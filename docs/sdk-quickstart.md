# SDK Quickstart

## Installation

```bash
npm install @sro/sdk
```

## Basic Usage

```ts
import { SROClient } from '@sro/sdk';

const client = new SROClient({
  apiUrl: 'https://api.sro.xyz',
  // apiKey: 'your-api-key', // optional
});

// Get a single score
const score = await client.getScore('GABC1234...');
if (score) {
  console.log(`Total score: ${score.total}`);
  console.log(`Payment history: ${score.paymentHistory}`);
}

// Batch scores
const scores = await client.batchGetScores(['GABC...', 'GXYZ...']);

// Get badges
const badges = await client.getBadges('GABC...');
badges.forEach((b) => console.log(b.badgeType));

// Check Sybil trust
const trusted = await client.isTrusted('GABC...');
console.log(`Trusted: ${trusted}`);
```

## Direct Contract Access

For on-chain reads without the API:

```ts
import { ReputationContract } from '@sro/sdk';

const contract = new ReputationContract({
  contractId: 'CXXX...',
  rpcUrl: 'https://soroban-testnet.stellar.org',
});

const score = await contract.getScore('GABC...');
```

## Reputation Gating Example

```ts
async function canAccessFeature(userAddress: string): Promise<boolean> {
  const score = await client.getScore(userAddress);
  const trusted = await client.isTrusted(userAddress);

  if (!score || !trusted) return false;
  return score.total >= 500; // require "Good" reputation
}
```
