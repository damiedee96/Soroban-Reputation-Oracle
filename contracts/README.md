# SRO Smart Contracts

Soroban smart contracts powering the Reputation Oracle.

## Contracts

| Contract | Description |
|----------|-------------|
| `reputation-core` | Core reputation score computation and storage |
| `reputation-badge` | NFT-style reputation badges (Trusted Merchant, etc.) |
| `reputation-registry` | User registration and profile management |
| `anti-sybil` | Anti-Sybil detection and suspicious activity flagging |

## Prerequisites

- Rust `>=1.74`
- `soroban-cli` installed: `cargo install --locked soroban-cli`

## Build

```bash
cargo build --release --target wasm32-unknown-unknown
```

## Test

```bash
cargo test
```

## Deploy (Testnet)

```bash
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/reputation_core.wasm \
  --network testnet \
  --source <YOUR_ACCOUNT>
```
