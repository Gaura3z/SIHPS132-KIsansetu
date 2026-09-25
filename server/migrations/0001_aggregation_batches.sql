-- Apply once when PostgreSQL is enabled. Local mode does not require migrations.
CREATE TABLE IF NOT EXISTS aggregation_batches (
  id TEXT PRIMARY KEY,
  fpo_id TEXT NOT NULL REFERENCES users(id),
  fpo_name TEXT NOT NULL,
  crop TEXT NOT NULL,
  grade TEXT NOT NULL,
  total_quantity_quintals NUMERIC NOT NULL,
  lot_ids JSONB NOT NULL,
  member_lots JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'ALLOCATED',
  created_at TIMESTAMP DEFAULT NOW()
);
