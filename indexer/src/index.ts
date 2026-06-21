import dotenv from 'dotenv';
import { logger } from './utils/logger';
import { SorobanEventIndexer } from './indexer/SorobanEventIndexer';
import { ScoreProcessor } from './processors/ScoreProcessor';
import { BadgeProcessor } from './processors/BadgeProcessor';

dotenv.config();

async function main() {
  logger.info('Starting SRO Indexer...');

  const indexer = new SorobanEventIndexer({
    rpcUrl: process.env.SOROBAN_RPC_URL!,
    networkPassphrase: process.env.SOROBAN_NETWORK_PASSPHRASE!,
    contracts: {
      reputationCore: process.env.CONTRACT_REPUTATION_CORE!,
      reputationBadge: process.env.CONTRACT_REPUTATION_BADGE!,
      reputationRegistry: process.env.CONTRACT_REPUTATION_REGISTRY!,
      antiSybil: process.env.CONTRACT_ANTI_SYBIL!,
    },
  });

  indexer.registerProcessor('score_updated', new ScoreProcessor());
  indexer.registerProcessor('badge_issued', new BadgeProcessor());

  await indexer.start();
}

main().catch((err) => {
  logger.error('Indexer fatal error', err);
  process.exit(1);
});
