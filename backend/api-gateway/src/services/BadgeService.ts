import { db } from '../db/client';

export interface Badge {
  id: string;
  address: string;
  badgeType: string;
  issuedAt: string;
  metadataUri: string;
}

export class BadgeService {
  async getBadges(address: string): Promise<Badge[]> {
    const result = await db.query(
      `SELECT * FROM reputation_badges WHERE address = $1 ORDER BY issued_at DESC`,
      [address]
    );
    return result.rows.map((row) => ({
      id: row.id,
      address: row.address,
      badgeType: row.badge_type,
      issuedAt: row.issued_at.toISOString(),
      metadataUri: row.metadata_uri,
    }));
  }
}
