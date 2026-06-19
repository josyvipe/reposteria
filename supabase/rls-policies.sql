-- ============================================================
-- POLÍTICAS RLS — Lectura pública para el catálogo
-- Ejecutar una sola vez en el SQL Editor de Supabase
-- ============================================================

-- 1. Habilitar RLS en las tablas (idempotente)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- 2. Eliminar políticas previas con el mismo nombre (evita conflictos)
DROP POLICY IF EXISTS "Public read access" ON categories;
DROP POLICY IF EXISTS "Public read access" ON products;

-- 3. Permitir SELECT a los roles anon y authenticated
CREATE POLICY "Public read access" ON categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access" ON products
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================
-- NOTAS
-- ============================================================
-- * Sin estas políticas, las consultas desde la app devuelven
--   arrays vacíos sin error → la página parece "no reconocer"
--   los productos aunque la tabla tenga datos.
-- * Si más adelante agregas INSERT/UPDATE/DELETE desde la app,
--   crea políticas adicionales restringidas al rol `authenticated`
--   o usa la service_role key en el backend.
