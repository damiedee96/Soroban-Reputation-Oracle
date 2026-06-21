import { SorobanRpc } from '@stellar/stellar-sdk';
import { EventProcessor } from '../indexer/SorobanEventIndexer';
import { db } from '../db/client';
import { logger } from '../utils/logger';

export class ScoreProcessor implements EventProcessor {
  async process(event: SorobanRpc.Api.RawEventResponse): Promise<void> {
    // Parse event data — structure depends on contract event emission
    const data = event.value ? JSON.parse(JSON.stringify(event.value)) : {};

    const address: string = data.address ?? '';
    const total: number = data.total ?? 0;
    const paymentHistory: number = data.payment_history ?? 0;
    const governance: number = data.governance ?? 0;
    const contribution: number = data.contribution ?? 0;
    const marketplace: number = data.marketplace ?? 0;
    const accountAge: number = data.account_age ?? 0;
    const ledger: number = Number(event.ledger);

    // Upsert current score
    await db.query(
      `INSERT INTO reputation_scores
         (address, total, payment_history, governance, contribution, marketplace, account_age, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       ON CONFLICT (address) DO UPDATE SET
         total = EXCLUDED.total,
         payment_history = EXCLUDED.payment_history,
         governance = EXCLUDED.governance,
         contribution = EXCLUDED.contribution,
         marketplace = EXCLUDED.marketplace,
         account_age = EXCLUDED.account_age,
         updated_at = NOW()`,
      [address, total, paymentHistory, governance, contribution, marketplace, accountAge]
    );

    // Append history record
    await db.query(
      `INSERT INTO reputation_score_history
         (address, total, payment_history, governance, contribution, marketplace, account_age, ledger_sequence)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [address, total, paymentHistory, governance, contribution, marketplace, accountAge, ledger]
    );

    logger.info(`Score updated for ${address}: total=${total}`);
  }
}
