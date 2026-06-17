CREATE TABLE IF NOT EXISTS members (
  id SERIAL PRIMARY KEY,
  discord_id VARCHAR(20) NOT NULL,
  guild_id VARCHAR(20) NOT NULL,
  username VARCHAR(100) NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL,
  left_at TIMESTAMPTZ,
  UNIQUE(discord_id, guild_id)
);

CREATE TABLE IF NOT EXISTS warnings (
  id SERIAL PRIMARY KEY,
  discord_id VARCHAR(20) NOT NULL,
  guild_id VARCHAR(20) NOT NULL,
  moderator_id VARCHAR(20) NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mod_actions (
  id SERIAL PRIMARY KEY,
  action_type VARCHAR(20) NOT NULL,
  target_id VARCHAR(20) NOT NULL,
  moderator_id VARCHAR(20) NOT NULL,
  guild_id VARCHAR(20) NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guild_config (
  id SERIAL PRIMARY KEY,
  guild_id VARCHAR(20) UNIQUE NOT NULL,
  mod_log_channel_id VARCHAR(20),
  warning_threshold INTEGER DEFAULT 3
);

CREATE TABLE IF NOT EXISTS points (
  id SERIAL PRIMARY KEY,
  discord_id VARCHAR(20) NOT NULL,
  guild_id VARCHAR(20) NOT NULL,
  points INTEGER DEFAULT 0,
  UNIQUE(discord_id, guild_id)
);