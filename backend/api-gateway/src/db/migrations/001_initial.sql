-- Migration: 001_initial
-- Creates core SRO tables

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User profiles
CREATE TABLE IF NOT EXISTS user_profiles (
    address         VARCHAR(64) PRIMARY KEY,
    handle          VARCHAR(100) NOT NULL,
    registered_at   TIMESTAMP NOT NULL DEFAULT NOW(),
    active          BOOLEAN NOT NULL DEFAULT TRUE
);

-- Current reputation scores (latest per address)
CREATE TABLE IF NOT EXISTS reputation_scores (
    address          VARCHAR(64) PRIMARY KEY,
    total            INT NOT NULL DEFAULT 0,
    payment_history  INT NOT NULL DEFAULT 0,
    governance       INT NOT NULL DEFAULT 0,
    contribution     INT NOT NULL DEFAULT 0,
    marketplace      INT NOT NULL DEFAULT 0,
    account_age      INT NOT NULL DEFAULT 0,
    updated_at       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Historical score snapshots
CREATE TABLE IF NOT EXISTS reputation_score_history (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    address          VARCHAR(64) NOT NULL,
    total            INT NOT NULL,
    payment_history  INT NOT NULL,
    governance       INT NOT NULL,
    contribution     INT NOT NULL,
    marketplace      INT NOT NULL,
    account_age      INT NOT NULL,
    updated_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    ledger_sequence  BIGINT NOT NULL
);

CREATE INDEX idx_score_history_address ON reputation_score_history(address);
CREATE INDEX idx_score_history_updated_at ON reputation_score_history(updated_at DESC);

-- Reputation badges
CREATE TABLE IF NOT EXISTS reputation_badges (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    address         VARCHAR(64) NOT NULL,
    badge_type      VARCHAR(50) NOT NULL,
    issued_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    metadata_uri    TEXT NOT NULL,
    revoked         BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_badges_address ON reputation_badges(address);

-- Anti-Sybil flags
CREATE TABLE IF NOT EXISTS sybil_flags (
    address         VARCHAR(64) PRIMARY KEY,
    risk_level      VARCHAR(20) NOT NULL,
    reason_code     INT NOT NULL,
    flagged_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    flagged_by      VARCHAR(64) NOT NULL,
    cleared         BOOLEAN NOT NULL DEFAULT FALSE
);
