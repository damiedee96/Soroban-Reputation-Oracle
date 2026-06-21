import { db } from '../db/client';
import { cache } from '../cache/redis';

export interface ReputationScore {
  address: string;
  total: number;
  paymentHistory: number;
  governance: number;
  contribution: number;
  marketplace: number;
  accountAge: number;
  updatedAt: string;
}

export class ReputationService {
  private readonly CACHE_TTL = 60; // seconds

  async getScore(address: string): Promise<ReputationScore | null> {
    const cacheKey = `score:${address}`;

    // Try cache first
    const cached = await cache.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fetch from DB
    const result = await db.query(
      `SELECT * FROM reputation_scores WHERE address = $1 LIMIT 1`,
      [address]
    );

    if (result.rows.length === 0) return null;

    const score = this.mapRow(result.rows[0]);
    await cache.setex(cacheKey, this.CACHE_TTL, JSON.stringify(score));
    return score;
  }

  async getScoreHistory(
    address: string,
    { limit, offset }: { limit: number; offset: number }
  ): Promise<ReputationScore[]> {
    const result = await db.query(
      `SELECT * FROM reputation_score_history
       WHERE address = $1
       ORDER BY updated_at DESC
       LIMIT $2 OFFSET $3`,
      [address, limit, offset]
    );
    return result.rows.map(this.mapRow);
  }

  async batchGetScores(addresses: string[]): Promise<ReputationScore[]> {
    const result = await db.query(
      `SELECT * FROM reputation_scores WHERE address = ANY($1)`,
      [addresses]
    );
    return result.rows.map(this.mapRow);
  }

  private mapRow(row: Record<string, unknown>): ReputationScore {
    return {
      address: row.address as string,
      total: row.total as number,
      paymentHistory: row.payment_history as number,
      governance: row.governance as number,
      contribution: row.contribution as number,
      marketplace: row.marketplace as number,
      accountAge: row.account_age as number,
      updatedAt: (row.updated_at as Date).toISOString(),
    };
  }
}
