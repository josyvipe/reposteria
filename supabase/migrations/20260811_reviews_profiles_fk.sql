-- ============================================================
-- MIGRATION: FK reviews.user_id -> profiles.id
-- Permite que PostgREST resuelva la relación `profiles(full_name)`
-- usada por /api/reviews (GET y POST) para obtener author_name.
--
-- Ejecutar UNA sola vez en el SQL Editor de Supabase.
-- No borra datos ni tablas: solo agrega una restricción de clave foránea.
-- ============================================================

-- 0) Guardia de seguridad: si existe alguna reseña cuyo user_id
--    no tenga un profile correspondiente, DETENERSE y avisar.
--    (No se borra nada automáticamente.)
DO $$
DECLARE
  orphan_count integer;
  orphan_user uuid;
BEGIN
  SELECT COUNT(*) INTO orphan_count
  FROM reviews r
  WHERE r.user_id IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = r.user_id
    );

  IF orphan_count > 0 THEN
    RAISE EXCEPTION 'Hay % reseñas huérfanas (user_id sin profile). '
      'Solución: crea una fila en profiles para cada user_id (con el mismo id, '
      'full_name desde auth.users.raw_user_meta_data->''full_name'') y vuelve a ejecutar. '
      'Avísame con el listado de user_id y reviso contigo.', orphan_count;
  END IF;
END $$;

-- 1) Crear la FK (idempotente).
ALTER TABLE reviews
  DROP CONSTRAINT IF EXISTS reviews_user_id_profiles_fkey;

ALTER TABLE reviews
  ADD CONSTRAINT reviews_user_id_profiles_fkey
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- 2) Índice de apoyo para la relación (mejora el JOIN de PostgREST).
CREATE INDEX IF NOT EXISTS idx_reviews_user_id_profiles ON reviews (user_id);

-- 3) Recarga del cache de esquema de PostgREST para que la nueva
--    relación esté disponible de inmediato (sin reiniciar Supabase).
NOTIFY pgrst, 'reload schema';