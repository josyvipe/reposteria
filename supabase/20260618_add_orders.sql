CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  preference_id text NOT NULL,
  payment_id text,
  status text NOT NULL DEFAULT 'pending',
  items jsonb NOT NULL,
  customer jsonb,
  total numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_preference_id ON orders (preference_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Public read for order status checks (service_role bypasses RLS for writes)
CREATE POLICY "Public read access" ON orders
  FOR SELECT USING (true);
