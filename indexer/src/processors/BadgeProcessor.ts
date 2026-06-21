import { SorobanRpc } from '@stellar/stellar-sdk';
import { EventProcessor } from '../indexer/SorobanEventIndexer';
import { db } from '../db/client';
import { logger } from '../utils/logger';

export class BadgeProcessor implements EventProcessor {
  async process(event: SorobanRpc.Api.RawEventResponse): Promise<void> {
    const data = event.value ? JSON.parse(JSON.stringify(event.value)) : {};

    const address: string = data.address ?? '';
    const badgeType: string = data.badge_type ?? '';
    const metadataUri: string = data.metadata_uri ?? '';

    await db.query(
      `INSERT INTO reputation_badges (address, badge_type, metadata_uri)
       VALUES ($1, $2, $3)`,
      [address, badgeType, metadataUri]
    );

    logger.info(`Badge issued to ${address}: type=${badgeType}`);
  }
}
