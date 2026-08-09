-- ============================================================
-- MIGRATION: Admin panel + stock + order events
-- Ejecutar una sola vez en el SQL Editor de Supabase
-- ============================================================

-- 1. Rol de admin en profiles (por defecto 'customer')
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'customer';
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles (role);

-- 2. Stock de productos.
--    NULL  => no se controla stock (sin límite)
--    0     => agotado
--    >= 1  => unidades disponibles
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock INTEGER;
CREATE INDEX IF NOT EXISTS idx_products_stock ON products (stock);

-- 3. Historial / auditoría de pedidos (eventos de status, notificaciones)
CREATE TABLE IF NOT EXISTS order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  event text NOT NULL,
  from_status text,
  to_status text,
  meta jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events (order_id);
CREATE INDEX IF NOT EXISTS idx_order_events_event ON order_events (event, order_id);

ALTER TABLE order_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access order_events" ON order_events;
CREATE POLICY "Service role full access order_events" ON order_events
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 4. Los admins (rol='admin') pueden leer y actualizar cualquier pedido.
--    Se valida por service_role en el backend, pero dejamos esta política
--    como respaldo si algún día se consulta con el user autenticado.
DROP POLICY IF EXISTS "Admins can read all orders" ON orders;
CREATE POLICY "Admins can read all orders" ON orders
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

-- 5. Backfill: los pedidos existentes se consideran confirmados/finalizados
--    según su estado actual para que el historial quede consistente.
INSERT INTO order_events (order_id, event, from_status, to_status)
SELECT id, 'status_changed', NULL, status
FROM orders
ON CONFLICT DO NOTHING;