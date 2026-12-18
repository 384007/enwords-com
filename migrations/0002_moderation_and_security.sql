ALTER TABLE word_comments ADD COLUMN moderated_at TEXT;

CREATE INDEX IF NOT EXISTS idx_word_comments_status_created
  ON word_comments (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_word_comments_author_created
  ON word_comments (author_key, created_at DESC);

CREATE TABLE IF NOT EXISTS auth_nonces (
  nonce TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  used_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS comment_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL,
  last_post_at INTEGER NOT NULL
);
