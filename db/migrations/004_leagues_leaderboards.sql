-- 004_leagues_leaderboards.sql
-- Fase 3: Leaderboards, Ligas Semanais, Modo Tranquilo e Moderação

-- Agregado semanal de XP (atualizado atomicamente no grantXp)
CREATE TABLE IF NOT EXISTS user_weekly_xp (
  username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  last_xp_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (username, week_start)
);

CREATE INDEX IF NOT EXISTS idx_weekly_xp_rank
  ON user_weekly_xp (week_start, xp DESC, last_xp_at ASC);

-- Total de XP de todos os tempos (para o ranking geral)
ALTER TABLE user_wallet ADD COLUMN IF NOT EXISTS xp_lifetime INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_wallet_xp_lifetime
  ON user_wallet (xp_lifetime DESC);

-- Preferências competitivas e moderação mínima no perfil
ALTER TABLE user_profile ADD COLUMN IF NOT EXISTS calm_mode BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE user_profile ADD COLUMN IF NOT EXISTS flagged_at TIMESTAMPTZ NULL;

CREATE INDEX IF NOT EXISTS idx_profile_country_public
  ON user_profile (country_code) WHERE is_public;

-- Estado de liga por usuário
CREATE TABLE IF NOT EXISTS user_league (
  username TEXT PRIMARY KEY REFERENCES users(username) ON DELETE CASCADE,
  tier SMALLINT NOT NULL DEFAULT 1 CHECK (tier BETWEEN 1 AND 7),
  highest_tier SMALLINT NOT NULL DEFAULT 1,
  last_seen_result_week DATE NULL
);

CREATE TABLE IF NOT EXISTS league_weeks (
  week_start DATE PRIMARY KEY,
  settled_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS league_groups (
  id BIGSERIAL PRIMARY KEY,
  week_start DATE NOT NULL,
  tier SMALLINT NOT NULL,
  member_count SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_league_groups_open
  ON league_groups (week_start, tier, member_count);

CREATE TABLE IF NOT EXISTS league_members (
  group_id BIGINT NOT NULL REFERENCES league_groups(id) ON DELETE CASCADE,
  username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, username),
  UNIQUE (username, week_start)
);

CREATE TABLE IF NOT EXISTS league_results (
  username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  group_id BIGINT NOT NULL,
  tier SMALLINT NOT NULL,
  rank SMALLINT NOT NULL,
  xp INTEGER NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('promoted','stayed','demoted')),
  gold_reward INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (username, week_start)
);

-- Backfill idempotente a partir de xp_ledger existente
INSERT INTO user_weekly_xp (username, week_start, xp, last_xp_at)
SELECT username, week_start, SUM(amount)::int, MAX(created_at)
FROM xp_ledger
GROUP BY username, week_start
ON CONFLICT (username, week_start) DO UPDATE SET
  xp = GREATEST(user_weekly_xp.xp, EXCLUDED.xp),
  last_xp_at = GREATEST(user_weekly_xp.last_xp_at, EXCLUDED.last_xp_at);

INSERT INTO user_wallet (username, xp_lifetime)
SELECT username, SUM(amount)::int
FROM xp_ledger
GROUP BY username
ON CONFLICT (username) DO UPDATE SET
  xp_lifetime = GREATEST(user_wallet.xp_lifetime, EXCLUDED.xp_lifetime);

