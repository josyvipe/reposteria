-- ============================================================
-- MIGRATION: site_settings (enlaces sociales y ajustes del sitio)
-- Ejecutar UNA sola vez en el SQL Editor de Supabase
-- ============================================================

CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read site settings" ON site_settings;
CREATE POLICY "public read site settings" ON site_settings
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "service full access site settings" ON site_settings;
CREATE POLICY "service full access site settings" ON site_settings
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);