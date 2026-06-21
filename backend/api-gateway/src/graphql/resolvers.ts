import { ReputationService } from '../services/ReputationService';
import { BadgeService } from '../services/BadgeService';

const reputationService = new ReputationService();
const badgeService = new BadgeService();

export const resolvers = {
  Query: {
    reputationScore: async (_: unknown, { address }: { address: string }) => {
      return reputationService.getScore(address);
    },

    reputationScores: async (_: unknown, { addresses }: { addresses: string[] }) => {
      return reputationService.batchGetScores(addresses);
    },

    badges: async (_: unknown, { address }: { address: string }) => {
      return badgeService.getBadges(address);
    },
  },
};
