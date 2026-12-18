CREATE TABLE IF NOT EXISTS wallet_profiles (
  profile_key TEXT PRIMARY KEY,
  address TEXT NOT NULL,
  chain_family TEXT NOT NULL,
  chain_id TEXT NOT NULL,
  chain_name TEXT NOT NULL,
  wallet_name TEXT NOT NULL,
  display_name TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS word_comments (
  id TEXT PRIMARY KEY,
  word TEXT NOT NULL,
  author_key TEXT NOT NULL,
  author_address TEXT NOT NULL,
  author_chain_family TEXT NOT NULL,
  author_chain_id TEXT NOT NULL,
  author_chain_name TEXT NOT NULL,
  body TEXT NOT NULL,
  locale TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'approved',
  liked_by_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_word_comments_word_created
  ON word_comments (word, created_at DESC);
