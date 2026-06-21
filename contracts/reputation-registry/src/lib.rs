#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, Map, String, Symbol,
};

const PROFILES: Symbol = symbol_short!("PROFILES");

/// User profile in the SRO registry
#[contracttype]
#[derive(Clone, Debug)]
pub struct UserProfile {
    pub address: Address,
    pub handle: String,
    pub registered_at: u32,
    pub active: bool,
}

#[contract]
pub struct ReputationRegistry;

#[contractimpl]
impl ReputationRegistry {
    /// Register a new user profile
    pub fn register(env: Env, user: Address, handle: String) {
        user.require_auth();

        let mut profiles: Map<Address, UserProfile> = env
            .storage()
            .persistent()
            .get(&PROFILES)
            .unwrap_or(Map::new(&env));

        if profiles.contains_key(user.clone()) {
            panic!("already registered");
        }

        let profile = UserProfile {
            address: user.clone(),
            handle,
            registered_at: env.ledger().sequence(),
            active: true,
        };

        profiles.set(user, profile);
        env.storage().persistent().set(&PROFILES, &profiles);
    }

    /// Get a user's profile
    pub fn get_profile(env: Env, user: Address) -> Option<UserProfile> {
        let profiles: Map<Address, UserProfile> = env
            .storage()
            .persistent()
            .get(&PROFILES)
            .unwrap_or(Map::new(&env));
        profiles.get(user)
    }

    /// Deactivate a profile (user self-service)
    pub fn deactivate(env: Env, user: Address) {
        user.require_auth();

        let mut profiles: Map<Address, UserProfile> = env
            .storage()
            .persistent()
            .get(&PROFILES)
            .unwrap_or(Map::new(&env));

        if let Some(mut profile) = profiles.get(user.clone()) {
            profile.active = false;
            profiles.set(user, profile);
            env.storage().persistent().set(&PROFILES, &profiles);
        }
    }
}
