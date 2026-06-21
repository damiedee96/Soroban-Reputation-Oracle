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

export interface Badge {
  id: string;
  address: string;
  badgeType: BadgeType;
  issuedAt: string;
  metadataUri: string;
}

export type BadgeType =
  | 'TrustedMerchant'
  | 'ReliableBorrower'
  | 'VerifiedContributor'
  | 'GovernanceLeader'
  | 'TopDeveloper';
