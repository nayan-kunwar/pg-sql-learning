-- Idempotent seed for local learning. Safe to re-run.

INSERT INTO users (email, name)
VALUES
  ('ada@example.com', 'Ada Lovelace'),
  ('alan@example.com', 'Alan Turing'),
  ('grace@example.com', 'Grace Hopper')
ON CONFLICT (email) DO NOTHING;

INSERT INTO products (sku, name, price_cents, stock)
VALUES
  ('WIDGET-1', 'Steel Widget', 1999, 50),
  ('GADGET-1', 'Brass Gadget', 3499, 20),
  ('BOLT-1', 'Titanium Bolt', 499, 200)
ON CONFLICT (sku) DO NOTHING;
