#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, Map, Symbol,
};

/// Storage keys
const SCORES: Symbol = symbol_short!("SCORES");
const ADMIN: Symbol = symbol_short!("ADMIN");

/// Reputation score breakdown for a user
#[contracttype]
#[derive(Clone, Debug)]
pub struct ReputationScore {
    /// Aggregate score (0–1000)
    pub total: u32,
    /// Sub-scores by category
    pub payment_history: u32,
    pub governance: u32,
    pub contribution: u32,
    pub marketplace: u32,
    pub account_age: u32,
    /// Last updated ledger
    pub updated_at: u32,
}

#[contract]
pub struct ReputationCore;

#[contractimpl]
impl ReputationCore {
    /// Initialize the contract with an admin address
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&ADMIN) {
            panic!("already initialized");
        }
        env.storage().instance().set(&ADMIN, &admin);
    }

    /// Update a user's reputation score (admin only)
    pub fn update_score(
        env: Env,
        caller: Address,
        user: Address,
        payment_history: u32,
        governance: u32,
        contribution: u32,
        marketplace: u32,
        account_age: u32,
    ) {
        caller.require_auth();
        let admin: Address = env.storage().instance().get(&ADMIN).unwrap();
        if caller != admin {
            panic!("unauthorized");
        }

        let total = Self::compute_total(payment_history, governance, contribution, marketplace, account_age);

        let score = ReputationScore {
            total,
            payment_history,
            governance,
            contribution,
            marketplace,
            account_age,
            updated_at: env.ledger().sequence(),
        };

        let mut scores: Map<Address, ReputationScore> = env
            .storage()
            .persistent()
            .get(&SCORES)
            .unwrap_or(Map::new(&env));

        scores.set(user, score);
        env.storage().persistent().set(&SCORES, &scores);
    }

    /// Query a user's reputation score
    pub fn get_score(env: Env, user: Address) -> Option<ReputationScore> {
        let scores: Map<Address, ReputationScore> = env
            .storage()
            .persistent()
            .get(&SCORES)
            .unwrap_or(Map::new(&env));
        scores.get(user)
    }

    /// Compute the aggregate score from sub-scores (weighted)
    fn compute_total(
        payment_history: u32,
        governance: u32,
        contribution: u32,
        marketplace: u32,
        account_age: u32,
    ) -> u32 {
        // Weights (must sum to 100)
        let weighted = (payment_history * 35)
            + (governance * 20)
            + (contribution * 20)
            + (marketplace * 15)
            + (account_age * 10);
        (weighted / 100).min(1000)
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::Address as _;
    use soroban_sdk::Env;

    #[test]
    fn test_update_and_get_score() {
        let env = Env::default();
        env.mock_all_auths();

        let contract_id = env.register_contract(None, ReputationCore);
        let client = ReputationCoreClient::new(&env, &contract_id);

        let admin = Address::generate(&env);
        let user = Address::generate(&env);

        client.initialize(&admin);
        client.update_score(&admin, &user, &800, &600, &700, &500, &400);

        let score = client.get_score(&user).unwrap();
        assert!(score.total > 0);
        assert_eq!(score.payment_history, 800);
    }
}
