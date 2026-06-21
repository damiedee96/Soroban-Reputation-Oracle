import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  type ReputationScore {
    address: String!
    total: Int!
    paymentHistory: Int!
    governance: Int!
    contribution: Int!
    marketplace: Int!
    accountAge: Int!
    updatedAt: String!
  }

  type Badge {
    id: ID!
    address: String!
    badgeType: String!
    issuedAt: String!
    metadataUri: String!
  }

  type Query {
    reputationScore(address: String!): ReputationScore
    reputationScores(addresses: [String!]!): [ReputationScore!]!
    badges(address: String!): [Badge!]!
  }

  type Subscription {
    scoreUpdated(address: String!): ReputationScore
  }
`;
