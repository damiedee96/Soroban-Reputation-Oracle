# SRO Architecture

## System Overview

```
                    ┌─────────────────────────────────────┐
                    │          Soroban Blockchain          │
                    │  ┌──────────┐  ┌─────────────────┐  │
                    │  │ Reputa-  │  │  Reputation     │  │
                    │  │ tion     │  │  Badge Contract │  │
                    │  │ Core     │  └─────────────────┘  │
                    │  └──────────┘  ┌─────────────────┐  │
                    │  ┌──────────┐  │  Anti-Sybil     │  │
                    │  │ Registry │  │  Contract       │  │
                    │  └──────────┘  └─────────────────┘  │
                    └───────────────┬─────────────────────┘
                                    │ Events (RPC)
                                    ▼
                    ┌───────────────────────────────────┐
                    │           SRO Indexer             │
                    │  (Polls Soroban RPC, processes    │
                    │   events, writes to PostgreSQL)   │
                    └──────────────┬────────────────────┘
                                   │
                    ┌──────────────▼────────────────────┐
                    │         PostgreSQL + Redis         │
                    │  reputation_scores, badges,        │
                    │  score_history, sybil_flags        │
                    └──────────────┬────────────────────┘
                                   │
                    ┌──────────────▼────────────────────┐
                    │         API Gateway               │
                    │  REST  │  GraphQL  │  WebSocket   │
                    └──────────────┬────────────────────┘
                                   │
                    ┌──────────────▼────────────────────┐
                    │    Consumers                       │
                    │  Frontend Dashboard                │
                    │  External DeFi / DAO Integrations │
                    │  @sro/sdk (JS/TS SDK)             │
                    └────────────────────────────────────┘
```

## Data Flow

1. Users interact with DApps on Soroban.
2. DApps call `ReputationCore.update_score()` to submit reputation data.
3. The **Indexer** polls the Soroban RPC for contract events.
4. On `score_updated` events, the indexer upserts data into **PostgreSQL** and invalidates **Redis** cache.
5. The **API Gateway** serves REST/GraphQL/WebSocket queries from frontend and third-party integrations.
6. The **Frontend Dashboard** shows users their live reputation profile and history.
7. Third-party apps use the **@sro/sdk** to integrate reputation gating.

## Scoring Model

| Factor | Weight |
|--------|--------|
| Payment History | 35% |
| Governance Participation | 20% |
| Contribution Activity | 20% |
| Marketplace Behavior | 15% |
| Account Age | 10% |

Score range: **0–1000**
- 750–1000: Excellent
- 500–749: Good
- 250–499: Fair
- 0–249: Poor
