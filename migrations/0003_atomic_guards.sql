ALTER TABLE word_comments ADD COLUMN normalized_body TEXT;

UPDATE word_comments
SET normalized_body = lower(trim(body))
WHERE normalized_body IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_word_comments_author_dedup
  ON word_comments (author_key, normalized_body)
  WHERE normalized_body IS NOT NULL AND COALESCE(status, 'approved') != 'rejected';

CREATE INDEX IF NOT EXISTS idx_word_comments_word_dedup
  ON word_comments (word, created_at DESC, normalized_body);

CREATE TABLE IF NOT EXISTS auth_nonce_challenges (
  nonce TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  issued_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_nonce_challenges_expires
  ON auth_nonce_challenges (expires_at);
