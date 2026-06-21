#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, Map, Symbol,
};

const FLAGS: Symbol = symbol_short!("FLAGS");
const ADMIN: Symbol = symbol_short!("ADMIN");

/// Risk level for a flagged account
#[contracttype]
#[derive(Clone, Debug, PartialEq)]
pub enum RiskLevel {
    Low,
    Medium,
    High,
    Banned,
}

/// Anti-Sybil flag record
#[contracttype]
#[derive(Clone, Debug)]
pub struct SybilFlag {
    pub risk_level: RiskLevel,
    pub reason_code: u32,
    pub flagged_at: u32,
    pub flagged_by: Address,
}

#[contract]
pub struct AntiSybil;

#[contractimpl]
impl AntiSybil {
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&ADMIN) {
            panic!("already initialized");
        }
        env.storage().instance().set(&ADMIN, &admin);
    }

    /// Flag a user as suspicious (admin only)
    pub fn flag_user(
        env: Env,
        caller: Address,
        user: Address,
        risk_level: RiskLevel,
        reason_code: u32,
    ) {
        caller.require_auth();
        let admin: Address = env.storage().instance().get(&ADMIN).unwrap();
        if caller != admin {
            panic!("unauthorized");
        }

        let flag = SybilFlag {
            risk_level,
            reason_code,
            flagged_at: env.ledger().sequence(),
            flagged_by: caller,
        };

        let mut flags: Map<Address, SybilFlag> = env
            .storage()
            .persistent()
            .get(&FLAGS)
            .unwrap_or(Map::new(&env));

        flags.set(user, flag);
        env.storage().persistent().set(&FLAGS, &flags);
    }

    /// Check if a user is flagged
    pub fn get_flag(env: Env, user: Address) -> Option<SybilFlag> {
        let flags: Map<Address, SybilFlag> = env
            .storage()
            .persistent()
            .get(&FLAGS)
            .unwrap_or(Map::new(&env));
        flags.get(user)
    }

    /// Clear a flag (admin only)
    pub fn clear_flag(env: Env, caller: Address, user: Address) {
        caller.require_auth();
        let admin: Address = env.storage().instance().get(&ADMIN).unwrap();
        if caller != admin {
            panic!("unauthorized");
        }

        let mut flags: Map<Address, SybilFlag> = env
            .storage()
            .persistent()
            .get(&FLAGS)
            .unwrap_or(Map::new(&env));

        flags.remove(user);
        env.storage().persistent().set(&FLAGS, &flags);
    }

    /// Check if a user passes Sybil check (not banned / high-risk)
    pub fn is_trusted(env: Env, user: Address) -> bool {
        let flags: Map<Address, SybilFlag> = env
            .storage()
            .persistent()
            .get(&FLAGS)
            .unwrap_or(Map::new(&env));

        match flags.get(user) {
            None => true,
            Some(flag) => {
                flag.risk_level != RiskLevel::High && flag.risk_level != RiskLevel::Banned
            }
        }
    }
}
