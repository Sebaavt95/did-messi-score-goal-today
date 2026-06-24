-- ============================================================
-- Did Messi score a goal today? — Database schema
-- Target: Supabase PostgreSQL
-- ============================================================

-- Enable UUID generation (already available on Supabase via pgcrypto)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Matches
-- ============================================================
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_date DATE NOT NULL,
  season VARCHAR(20) NOT NULL,
  competition VARCHAR(100) NOT NULL,
  team VARCHAR(100) NOT NULL,
  opponent VARCHAR(100) NOT NULL,
  final_score VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_matches_match_date ON matches(match_date);
CREATE INDEX idx_matches_season ON matches(season);
CREATE INDEX idx_matches_competition ON matches(competition);

-- ============================================================
-- Goals
-- ============================================================
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  minute VARCHAR(10) NOT NULL,
  goal_order INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- Unique constraints (required for idempotent upserts)
-- ============================================================
-- Run these after creating the tables if they are not part of CREATE TABLE.
ALTER TABLE matches ADD CONSTRAINT matches_unique UNIQUE (match_date, team, opponent);
ALTER TABLE goals ADD CONSTRAINT goals_unique UNIQUE (match_id, minute);
