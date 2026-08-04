-- ============================================================
-- POLÍTICAS RLS — Lectura pública para el catálogo
-- Ejecutar una sola vez en el SQL Editor de Supabase
-- ============================================================

-- 1. Habilitar RLS en las tablas (idempotente)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- 2. Eliminar políticas previas con el mismo nombre (evita conflictos)
DROP POLICY IF EXISTS "Public read access" ON categories;
DROP POLICY IF EXISTS "Public read access" ON products;
DROP POLICY IF EXISTS "Service role full access" ON orders;

-- 3. Permitir SELECT a los roles anon y authenticated
CREATE POLICY "Public read access" ON categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access" ON products
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 4. Solo service_role puede acceder a orders (via backend)
CREATE POLICY "Service role full access" ON orders
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 5. Usuarios autenticados solo ven sus propios pedidos
DROP POLICY IF EXISTS "Users can read own orders" ON orders;

CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- NOTAS
-- ============================================================
-- * Sin estas políticas, las consultas desde la app devuelven
--   arrays vacíos sin error → la página parece "no reconocer"
--   los productos aunque la tabla tenga datos.
-- * La tabla orders es accesible desde el backend (service_role)
--   y los usuarios autenticados solo pueden leer sus propios pedidos.
