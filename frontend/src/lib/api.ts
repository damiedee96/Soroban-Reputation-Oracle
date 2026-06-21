import axios from 'axios';
import { ReputationScore, Badge } from '@/types/reputation';

const client = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL + '/api/v1',
  timeout: 10000,
});

export const api = {
  async getScore(address: string): Promise<ReputationScore> {
    const { data } = await client.get(`/reputation/${address}`);
    return data.data;
  },

  async getScoreHistory(address: string, limit = 30): Promise<ReputationScore[]> {
    const { data } = await client.get(`/reputation/${address}/history`, {
      params: { limit },
    });
    return data.data;
  },

  async getBadges(address: string): Promise<Badge[]> {
    const { data } = await client.get(`/badges/${address}`);
    return data.data;
  },

  async batchGetScores(addresses: string[]): Promise<ReputationScore[]> {
    const { data } = await client.post('/reputation/query/batch', { addresses });
    return data.data;
  },
};
