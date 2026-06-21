import axios, { AxiosInstance } from 'axios';
import {
  SROClientConfig,
  ReputationScore,
  Badge,
  QueryOptions,
} from './types';

/**
 * SROClient — main entry point for the Soroban Reputation Oracle SDK.
 *
 * @example
 * ```ts
 * import { SROClient } from '@sro/sdk';
 *
 * const client = new SROClient({ apiUrl: 'https://api.sro.xyz' });
 * const score = await client.getScore('GABC...');
 * console.log(score.total); // e.g. 750
 * ```
 */
export class SROClient {
  private http: AxiosInstance;

  constructor(config: SROClientConfig) {
    this.http = axios.create({
      baseURL: `${config.apiUrl}/api/v1`,
      timeout: config.timeout ?? 10_000,
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey ? { 'X-API-Key': config.apiKey } : {}),
      },
    });
  }

  /**
   * Get the current reputation score for a Stellar address.
   */
  async getScore(address: string): Promise<ReputationScore | null> {
    try {
      const { data } = await this.http.get(`/reputation/${address}`);
      return data.data as ReputationScore;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 404) return null;
      throw err;
    }
  }

  /**
   * Fetch score history for a Stellar address.
   */
  async getScoreHistory(
    address: string,
    options: QueryOptions = {}
  ): Promise<ReputationScore[]> {
    const { data } = await this.http.get(`/reputation/${address}/history`, {
      params: { limit: options.limit ?? 20, offset: options.offset ?? 0 },
    });
    return data.data as ReputationScore[];
  }

  /**
   * Batch fetch scores for multiple addresses (max 50 per call).
   */
  async batchGetScores(addresses: string[]): Promise<ReputationScore[]> {
    if (addresses.length === 0) return [];
    if (addresses.length > 50) {
      throw new Error('Batch size cannot exceed 50 addresses');
    }
    const { data } = await this.http.post('/reputation/query/batch', { addresses });
    return data.data as ReputationScore[];
  }

  /**
   * Get all reputation badges for a Stellar address.
   */
  async getBadges(address: string): Promise<Badge[]> {
    const { data } = await this.http.get(`/badges/${address}`);
    return data.data as Badge[];
  }

  /**
   * Check if an address passes the Sybil check.
   * Returns true if the address is considered trusted.
   */
  async isTrusted(address: string): Promise<boolean> {
    try {
      const { data } = await this.http.get(`/anti-sybil/${address}/trusted`);
      return data.data.trusted as boolean;
    } catch {
      return false;
    }
  }
}
