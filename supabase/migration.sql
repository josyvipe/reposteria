-- ============================================================
-- MIGRACIÓN: Agregar detalles a productos (bebidas/infusiones)
-- Ejecutar en el SQL Editor de Supabase
-- ============================================================

-- 1. Agregar columnas
ALTER TABLE products ADD COLUMN IF NOT EXISTS ingredients TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS size_options JSONB DEFAULT NULL;

-- 2. Poblar datos de bebidas
UPDATE products SET
  ingredients = 'Naranja, manzana, piña, plátano',
  size_options = '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000010';

UPDATE products SET
  ingredients = 'Frutas de estación (variable según temporada)',
  size_options = '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000011';

UPDATE products SET
  ingredients = 'Naranja natural 100%',
  size_options = '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000012';

UPDATE products SET
  ingredients = 'Limón, agua, azúcar, hielo',
  size_options = '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000013';

UPDATE products SET
  ingredients = 'Maracuyá, agua, azúcar, hielo',
  size_options = '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000014';

UPDATE products SET
  ingredients = 'Limón, hierba luisa, agua, azúcar, hielo',
  size_options = '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000015';

-- 3. Poblar datos de infusiones
UPDATE products SET
  ingredients = 'Hojas de menta natural',
  size_options = '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000040';

UPDATE products SET
  ingredients = 'Frutas rojas deshidratadas, hibisco',
  size_options = '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000041';

UPDATE products SET
  ingredients = 'Hierba luisa natural',
  size_options = '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000042';

UPDATE products SET
  ingredients = 'Manzanilla natural',
  size_options = '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000043';

UPDATE products SET
  ingredients = 'Té verde, antioxidantes naturales',
  size_options = '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'
WHERE id = 'b0000001-0000-0000-0000-000000000044';
