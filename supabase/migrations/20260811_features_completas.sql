-- ============================================================
-- MIGRATION: Características completas (favoritos, cupones,
-- reseñas, puntos, pedido en vivo)
-- Ejecutar UNA sola vez en el SQL Editor de Supabase
-- ============================================================

-- ============================================================
-- 1. FAVORITOS
-- ============================================================
CREATE TABLE IF NOT EXISTS favorites (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users manage own favorites" ON favorites;
CREATE POLICY "users manage own favorites" ON favorites
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- 2. CUPONES DE DESCUENTO
-- ============================================================
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  type text NOT NULL DEFAULT 'percent' CHECK (type IN ('percent', 'fixed')),
  value numeric NOT NULL,
  min_order numeric NOT NULL DEFAULT 0,
  max_discount numeric,
  active boolean NOT NULL DEFAULT true,
  usage_limit integer,
  used_count integer NOT NULL DEFAULT 0,
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons (code);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read coupons" ON coupons;
CREATE POLICY "public read coupons" ON coupons
  FOR SELECT TO anon, authenticated
  USING (active);

DROP POLICY IF EXISTS "service full access coupons" ON coupons;
CREATE POLICY "service full access coupons" ON coupons
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- Incremento atómico del contador de usos.
CREATE OR REPLACE FUNCTION increment_coupon_usage(p_coupon_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE coupons SET used_count = used_count + 1 WHERE id = p_coupon_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_coupon_usage(uuid) TO service_role, authenticated;

-- ============================================================
-- 3. Columnas de descuento/puntos en orders
-- ============================================================
ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_id uuid REFERENCES coupons(id) ON DELETE SET NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_discount numeric NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS points_redeemed integer NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS points_discount numeric NOT NULL DEFAULT 0;

-- Seguridad: el cliente solo ve sus propios pedidos. Reemplaza la política
-- "Public read access" (UTF-8) de la migración base que exponía todos los pedidos.
DROP POLICY IF EXISTS "Public read access" ON orders;
DROP POLICY IF EXISTS "users read own orders" ON orders;
CREATE POLICY "users read own orders" ON orders
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- ============================================================
-- 4. RESEÑAS
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews (product_id);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read reviews" ON reviews;
CREATE POLICY "public read reviews" ON reviews
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "users manage own reviews" ON reviews;
CREATE POLICY "users manage own reviews" ON reviews
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "users update own reviews" ON reviews;
CREATE POLICY "users update own reviews" ON reviews
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "users delete own reviews" ON reviews;
CREATE POLICY "users delete own reviews" ON reviews
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- 5. PUNTOS DE FIDELIDAD
-- ============================================================
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS points_balance integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS points_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  amount integer NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_points_ledger_user ON points_ledger (user_id);
CREATE INDEX IF NOT EXISTS idx_points_ledger_order ON points_ledger (order_id);

ALTER TABLE points_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users read own points" ON points_ledger;
CREATE POLICY "users read own points" ON points_ledger
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "service full access points" ON points_ledger;
CREATE POLICY "service full access points" ON points_ledger
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- Canje de puntos: descuenta del saldo y registra en el ledger.
CREATE OR REPLACE FUNCTION redeem_points(p_user_id uuid, p_points integer, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_balance integer;
BEGIN
  SELECT points_balance INTO v_balance FROM profiles WHERE id = p_user_id FOR UPDATE;
  IF v_balance IS NULL OR v_balance < p_points THEN
    RETURN false;
  END IF;

  UPDATE profiles SET points_balance = COALESCE(points_balance, 0) - p_points WHERE id = p_user_id;
  INSERT INTO points_ledger (user_id, order_id, amount, reason)
    VALUES (p_user_id, NULL, -p_points, p_reason);
  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.redeem_points(uuid, integer, text) TO authenticated;

-- Devuelve los puntos canjeados cuando el pedido se cancela o reembolsa.
CREATE OR REPLACE FUNCTION restore_redeemed_points(p_user_id uuid, p_order_id uuid, p_points integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles SET points_balance = COALESCE(points_balance, 0) + p_points WHERE id = p_user_id;
  INSERT INTO points_ledger (user_id, order_id, amount, reason)
    VALUES (p_user_id, p_order_id, p_points, 'reversion canje');
  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.restore_redeemed_points(uuid, uuid, integer) TO authenticated;

-- Trigger: otorga puntos al aprobar (y los revierte si se cancela/rembolsa).
-- Regla de negocio: 1 punto por cada S/ 1 gastado (floor del total).
CREATE OR REPLACE FUNCTION manage_order_points() RETURNS trigger AS $$
DECLARE
  awarded integer;
  points int;
BEGIN
  -- Rechazar doble otorgamiento (webhook + admin pueden llegar a 'approved').
  IF new.status = 'approved' AND (old.status IS DISTINCT FROM 'approved') AND new.user_id IS NOT NULL THEN
    SELECT COALESCE(SUM(amount), 0) INTO awarded FROM points_ledger
      WHERE order_id = new.id AND reason = 'compra';
    IF awarded = 0 THEN
      points := FLOOR(COALESCE(new.total, 0));
      IF points > 0 THEN
        UPDATE profiles SET points_balance = COALESCE(points_balance, 0) + points WHERE id = new.user_id;
        INSERT INTO points_ledger (user_id, order_id, amount, reason)
          VALUES (new.user_id, new.id, points, 'compra');
      END IF;
    END IF;
  END IF;

  -- Revertir puntos otorgados si el pedido se cancela o reembolsa después.
  IF new.status IN ('cancelled', 'refunded', 'rejected')
     AND old.status IS DISTINCT FROM new.status
     AND new.user_id IS NOT NULL THEN
    SELECT COALESCE(SUM(amount), 0) INTO awarded FROM points_ledger
      WHERE order_id = new.id AND reason = 'compra';
    IF awarded > 0 THEN
      UPDATE profiles
        SET points_balance = GREATEST(COALESCE(points_balance, 0) - awarded, 0)
        WHERE id = new.user_id;
      INSERT INTO points_ledger (user_id, order_id, amount, reason)
        VALUES (new.user_id, new.id, -awarded, 'reversion');
    END IF;
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_manage_order_points ON orders;
CREATE TRIGGER trg_manage_order_points
  AFTER UPDATE OF status ON orders
  FOR EACH ROW EXECUTE FUNCTION manage_order_points();

-- ============================================================
-- 6. Historial de pedidos: el cliente lee sus propios eventos
-- ============================================================
DROP POLICY IF EXISTS "users read own order events" ON order_events;
CREATE POLICY "users read own order events" ON order_events
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_events.order_id AND o.user_id = auth.uid()
  ));

-- ============================================================
-- 7. Realtime: permitir suscribirse a los cambios de orders
-- (para el seguimiento en vivo del estado del pedido)
-- ============================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE orders;
  END IF;
END $$;

-- ============================================================
-- 8. Backfill: puntos a perfiles con historial de compras previo
-- ============================================================
UPDATE profiles p
SET points_balance = points_balance + t.points
FROM (
  SELECT user_id, SUM(FLOOR(COALESCE(total, 0))) AS points
  FROM orders
  WHERE status IN ('approved', 'ready', 'on_way', 'delivered')
    AND user_id IS NOT NULL
  GROUP BY user_id
) t
WHERE p.id = t.user_id
  AND NOT EXISTS (
    SELECT 1 FROM points_ledger l
    WHERE l.user_id = p.id AND l.reason = 'compra'
  );