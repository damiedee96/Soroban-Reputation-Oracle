import { SorobanRpc, xdr } from '@stellar/stellar-sdk';
import { db } from '../db/client';
import { logger } from '../utils/logger';
import pRetry from 'p-retry';

interface IndexerConfig {
  rpcUrl: string;
  networkPassphrase: string;
  contracts: {
    reputationCore: string;
    reputationBadge: string;
    reputationRegistry: string;
    antiSybil: string;
  };
}

export interface EventProcessor {
  process(event: SorobanRpc.Api.RawEventResponse): Promise<void>;
}

export class SorobanEventIndexer {
  private server: SorobanRpc.Server;
  private processors = new Map<string, EventProcessor>();
  private running = false;
  private readonly POLL_INTERVAL = 5000; // ms
  private readonly CURSOR_KEY = 'indexer_cursor';

  constructor(private config: IndexerConfig) {
    this.server = new SorobanRpc.Server(config.rpcUrl);
  }

  registerProcessor(eventTopic: string, processor: EventProcessor) {
    this.processors.set(eventTopic, processor);
  }

  async start() {
    this.running = true;
    logger.info('Indexer started, polling Soroban RPC...');

    while (this.running) {
      await pRetry(() => this.poll(), {
        retries: 3,
        onFailedAttempt: (err) => logger.warn('Poll failed, retrying...', err),
      });
      await this.sleep(this.POLL_INTERVAL);
    }
  }

  stop() {
    this.running = false;
  }

  private async poll() {
    const cursor = await this.getCursor();
    const contractIds = Object.values(this.config.contracts).filter(Boolean);

    const response = await this.server.getEvents({
      startLedger: cursor,
      filters: [{ type: 'contract', contractIds }],
      limit: 100,
    });

    for (const event of response.events) {
      await this.handleEvent(event);
    }

    if (response.events.length > 0) {
      const lastEvent = response.events[response.events.length - 1];
      await this.saveCursor(Number(lastEvent.ledger) + 1);
    }
  }

  private async handleEvent(event: SorobanRpc.Api.RawEventResponse) {
    try {
      // Extract the first topic as event name
      const topics = event.topic.map((t) => xdr.ScVal.fromXDR(t, 'base64'));
      const eventName = topics[0]?.str()?.toString() ?? 'unknown';

      const processor = this.processors.get(eventName);
      if (processor) {
        await processor.process(event);
      }

      // Store raw event
      await db.query(
        `INSERT INTO indexed_events (contract_id, ledger, event_name, raw_event)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING`,
        [event.contractId, event.ledger, eventName, JSON.stringify(event)]
      );
    } catch (err) {
      logger.error('Error processing event', { event, err });
    }
  }

  private async getCursor(): Promise<number> {
    const result = await db.query(
      `SELECT value FROM indexer_state WHERE key = $1`,
      [this.CURSOR_KEY]
    );
    return result.rows.length > 0 ? Number(result.rows[0].value) : 1;
  }

  private async saveCursor(ledger: number) {
    await db.query(
      `INSERT INTO indexer_state (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [this.CURSOR_KEY, ledger.toString()]
    );
  }

  private sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
