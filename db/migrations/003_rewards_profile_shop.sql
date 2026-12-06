-- 003_rewards_profile_shop.sql
-- Economia (Ouro e XP), Perfil Público e Loja Cosmética

-- Carteira (saldo em cache; a verdade é o ledger)
CREATE TABLE IF NOT EXISTS user_wallet (
  username TEXT PRIMARY KEY REFERENCES users(username) ON DELETE CASCADE,
  gold_balance INTEGER NOT NULL DEFAULT 0 CHECK (gold_balance >= 0),
  gold_lifetime INTEGER NOT NULL DEFAULT 0,
  backfilled_at TIMESTAMPTZ NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gold_ledger (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  source TEXT NOT NULL,
  ref_key TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (username, source, ref_key)
);

CREATE INDEX IF NOT EXISTS idx_gold_ledger_user_time
  ON gold_ledger (username, created_at DESC);

CREATE TABLE IF NOT EXISTS xp_ledger (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  source TEXT NOT NULL,
  ref_key TEXT NOT NULL,
  day DATE NOT NULL,
  week_start DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (username, source, ref_key)
);

-- Já indexado para o leaderboard semanal da Fase 3
CREATE INDEX IF NOT EXISTS idx_xp_ledger_week
  ON xp_ledger (week_start, username);

-- Perfil público (separado do login)
CREATE TABLE IF NOT EXISTS user_profile (
  username TEXT PRIMARY KEY REFERENCES users(username) ON DELETE CASCADE,
  display_name TEXT NULL,
  country_code CHAR(2) NULL,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_hanzi TEXT NOT NULL DEFAULT '读',
  equipped JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_profile_display_name
  ON user_profile (LOWER(display_name)) WHERE display_name IS NOT NULL;

CREATE TABLE IF NOT EXISTS user_inventory (
  username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  price_paid INTEGER NOT NULL,
  acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (username, item_id)
);
