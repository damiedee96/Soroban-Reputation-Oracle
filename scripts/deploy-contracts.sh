#!/usr/bin/env bash
# deploy-contracts.sh — Deploy all SRO Soroban contracts to the target network
set -euo pipefail

NETWORK="${NETWORK:-testnet}"
SOURCE="${SOURCE:-default}"
CONTRACTS_DIR="$(cd "$(dirname "$0")/../contracts" && pwd)"

echo "Building contracts for wasm32..."
cd "$CONTRACTS_DIR"
cargo build --release --target wasm32-unknown-unknown

WASM_DIR="$CONTRACTS_DIR/target/wasm32-unknown-unknown/release"

declare -A CONTRACTS=(
  ["reputation-core"]="reputation_core.wasm"
  ["reputation-badge"]="reputation_badge.wasm"
  ["reputation-registry"]="reputation_registry.wasm"
  ["anti-sybil"]="anti_sybil.wasm"
)

for name in "${!CONTRACTS[@]}"; do
  wasm="${WASM_DIR}/${CONTRACTS[$name]}"
  echo "Deploying $name..."
  CONTRACT_ID=$(soroban contract deploy \
    --wasm "$wasm" \
    --network "$NETWORK" \
    --source "$SOURCE")
  echo "$name deployed at: $CONTRACT_ID"
  export "CONTRACT_${name//-/_}"="$CONTRACT_ID"
done

echo ""
echo "All contracts deployed. Add these to your .env:"
echo "CONTRACT_REPUTATION_CORE=$CONTRACT_reputation_core"
echo "CONTRACT_REPUTATION_BADGE=$CONTRACT_reputation_badge"
echo "CONTRACT_REPUTATION_REGISTRY=$CONTRACT_reputation_registry"
echo "CONTRACT_ANTI_SYBIL=$CONTRACT_anti_sybil"
