CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  preference_id text NOT NULL,
  payment_id text,
  status text NOT NULL DEFAULT 'pending',
  items jsonb NOT NULL,
  customer jsonb,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  delivery_type text NOT NULL DEFAULT 'pickup',
  delivery_district text,
  delivery_address text,
  delivery_cost numeric NOT NULL DEFAULT 0,
  coupon_id uuid,
  coupon_code text,
  coupon_discount numeric NOT NULL DEFAULT 0,
  points_redeemed integer NOT NULL DEFAULT 0,
  points_discount numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_preference_id ON orders (preference_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Public read for order status checks (service_role bypasses RLS for writes)
CREATE POLICY "Public read access" ON orders
  FOR SELECT USING (true);
