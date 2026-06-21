#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, Map, String, Symbol, Vec,
};

const BADGES: Symbol = symbol_short!("BADGES");
const ADMIN: Symbol = symbol_short!("ADMIN");

/// Badge types available in the SRO ecosystem
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum BadgeType {
    TrustedMerchant,
    ReliableBorrower,
    VerifiedContributor,
    GovernanceLeader,
    TopDeveloper,
}

/// A reputation badge issued to a user
#[contracttype]
#[derive(Clone, Debug)]
pub struct Badge {
    pub badge_type: BadgeType,
    pub issued_at: u32,
    pub metadata_uri: String,
}

#[contract]
pub struct ReputationBadge;

#[contractimpl]
impl ReputationBadge {
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&ADMIN) {
            panic!("already initialized");
        }
        env.storage().instance().set(&ADMIN, &admin);
    }

    /// Issue a badge to a user (admin only)
    pub fn issue_badge(
        env: Env,
        caller: Address,
        user: Address,
        badge_type: BadgeType,
        metadata_uri: String,
    ) {
        caller.require_auth();
        let admin: Address = env.storage().instance().get(&ADMIN).unwrap();
        if caller != admin {
            panic!("unauthorized");
        }

        let badge = Badge {
            badge_type,
            issued_at: env.ledger().sequence(),
            metadata_uri,
        };

        let mut all_badges: Map<Address, Vec<Badge>> = env
            .storage()
            .persistent()
            .get(&BADGES)
            .unwrap_or(Map::new(&env));

        let mut user_badges = all_badges
            .get(user.clone())
            .unwrap_or(Vec::new(&env));
        user_badges.push_back(badge);
        all_badges.set(user, user_badges);

        env.storage().persistent().set(&BADGES, &all_badges);
    }

    /// Get all badges for a user
    pub fn get_badges(env: Env, user: Address) -> Vec<Badge> {
        let all_badges: Map<Address, Vec<Badge>> = env
            .storage()
            .persistent()
            .get(&BADGES)
            .unwrap_or(Map::new(&env));
        all_badges.get(user).unwrap_or(Vec::new(&env))
    }

    /// Revoke a badge by index (admin only)
    pub fn revoke_badge(env: Env, caller: Address, user: Address, index: u32) {
        caller.require_auth();
        let admin: Address = env.storage().instance().get(&ADMIN).unwrap();
        if caller != admin {
            panic!("unauthorized");
        }

        let mut all_badges: Map<Address, Vec<Badge>> = env
            .storage()
            .persistent()
            .get(&BADGES)
            .unwrap_or(Map::new(&env));

        if let Some(mut user_badges) = all_badges.get(user.clone()) {
            user_badges.remove(index);
            all_badges.set(user, user_badges);
            env.storage().persistent().set(&BADGES, &all_badges);
        }
    }
}
