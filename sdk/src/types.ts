export interface SROClientConfig {
  /** SRO API base URL */
  apiUrl: string;
  /** Optional API key for authenticated requests */
  apiKey?: string;
  /** Request timeout in milliseconds (default: 10000) */
  timeout?: number;
}

export interface QueryOptions {
  limit?: number;
  offset?: number;
}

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

export type BadgeType =
  | 'TrustedMerchant'
  | 'ReliableBorrower'
  | 'VerifiedContributor'
  | 'GovernanceLeader'
  | 'TopDeveloper';

export interface Badge {
  id: string;
  address: string;
  badgeType: BadgeType;
  issuedAt: string;
  metadataUri: string;
}
