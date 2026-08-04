-- ============================================================
-- SCRIPT DE INSERCIÓN — Llau Dì
-- Ejecutar en el SQL Editor de Supabase
-- ============================================================

-- Agregar columnas de detalle para bebidas e infusiones
ALTER TABLE products ADD COLUMN IF NOT EXISTS ingredients TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS size_options JSONB DEFAULT NULL;

-- Limpiar datos existentes (opcional, ejecuta con cuidado)
-- DELETE FROM products;
-- DELETE FROM categories;

-- ============================================================
-- CATEGORÍAS (actualizadas según documento)
-- ============================================================
INSERT INTO categories (id, name, slug, description, image_url) VALUES
  ('a0000001-0000-0000-0000-000000000001', 'Desayunos',       'desayunos',       'Opciones saludables, waffles, panqueques y alternativas fit.',                          'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600'),
  ('a0000001-0000-0000-0000-000000000002', 'Bebidas',         'bebidas',         'Jugos naturales, limonadas y extractos cítricos.',                                      'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600'),
  ('a0000001-0000-0000-0000-000000000003', 'Smoothies',       'smoothies',       'Batidos espesos, combinaciones funcionales y frutales.',                                'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600'),
  ('a0000001-0000-0000-0000-000000000004', 'Postres Personales', 'postres-personales', 'Repostería y dulces en porciones individuales.',                                     'https://images.unsplash.com/photo-1553787434-dd9eb1c386fc?w=600'),
  ('a0000001-0000-0000-0000-000000000005', 'Infusiones',      'infusiones',      'Bebidas calientes aromáticas a base de hierbas y frutos.',                              'https://images.unsplash.com/photo-1572495641004-28421ae25c8a?w=600')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PRODUCTOS
-- ============================================================

-- === DESAYUNOS (category_id = a0000001-...001) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000001',
    'Desayuno fit',
    'Selección múltiple/individual de frutas y sabor base. Opción saludable para empezar el día.',
    7.50,
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=600',
    'a0000001-0000-0000-0000-000000000001',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000002',
    'Chía Pudding',
    'Pudding de chía cremoso con selección de frutas como acompañamiento.',
    6.50,
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600',
    'a0000001-0000-0000-0000-000000000001',
    true,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000003',
    'Parfait',
    'Selección de frutas de estación para las capas. Yogurt granola y frutas frescas.',
    7.00,
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000004',
    'Ensalada fruta',
    'Mezcla estándar de frutas seleccionadas. Fresca y natural.',
    6.00,
    'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '5 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000005',
    'Panqueques',
    'Selección de sabor de masa/salsa y toppings adicionales. Esponjosos y dorados.',
    8.50,
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600',
    'a0000001-0000-0000-0000-000000000001',
    true,
    NOW() - INTERVAL '4 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000006',
    'Wafles',
    'Selección de sabor base y modificadores de toppings. Crujientes por fuera suaves por dentro.',
    9.00,
    'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '3 days'
  );

-- === BEBIDAS (category_id = a0000001-...002) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000010',
    'Jugo surtido',
    'Combinación de frutas clásica predefinida. Refrescante y natural.',
    5.50,
    'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=600',
    'a0000001-0000-0000-0000-000000000002',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000011',
    'Jugo Estacion',
    'Selección dinámica dependiente de la temporada. Frutas de la estación.',
    6.00,
    'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000012',
    'Jugo naranja',
    'Producto simple líquido. Jugo de naranja natural recién exprimido.',
    4.50,
    'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000013',
    'Limonada',
    'Bebida clásica a base de limón. Dulce y refrescante.',
    4.00,
    'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600',
    'a0000001-0000-0000-0000-000000000002',
    true,
    NOW() - INTERVAL '5 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000014',
    'Maracuya',
    'Bebida clásica a base de maracuyá. Tropical y vibrante.',
    5.00,
    'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '4 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000015',
    'Limonada hierba luisa',
    'Fusión e infusión fría de limón y hierba luisa. Aromática y refrescante.',
    5.00,
    'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '3 days'
  );

-- === SMOOTHIES (category_id = a0000001-...003) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000020',
    'Frutos rojos',
    'Batido cremoso de fresas arándanos y moras. Antiooxidante y delicioso.',
    7.50,
    'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600',
    'a0000001-0000-0000-0000-000000000003',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000021',
    'Hulk detox',
    'Batido verde funcional y saludable. Espinaca piña y jengibre.',
    8.00,
    'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600',
    'a0000001-0000-0000-0000-000000000003',
    false,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000022',
    'Maracumango',
    'Combinación frutal de maracuyá y mango. Tropical y cremoso.',
    7.50,
    'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600',
    'a0000001-0000-0000-0000-000000000003',
    true,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000023',
    'Power smoothie',
    'Batido energético premium. Plátano avena proteína y superfoods.',
    9.00,
    'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600',
    'a0000001-0000-0000-0000-000000000003',
    false,
    NOW() - INTERVAL '5 days'
  );

-- === POSTRES PERSONALES (category_id = a0000001-...004) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000030',
    'Fresa crema',
    'Postre individual a base de fresas frescas y crema. Clásico y elegante.',
    6.50,
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=600',
    'a0000001-0000-0000-0000-000000000004',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000031',
    'Cheese cake',
    'Porción individual de tarta de queso. Cremosa y suave.',
    7.50,
    'https://images.unsplash.com/photo-1534352956036-cd81e27dd615?w=600',
    'a0000001-0000-0000-0000-000000000004',
    true,
    NOW() - INTERVAL '7 days'
  );

-- === INFUSIONES (category_id = a0000001-...005) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000040',
    'Menta',
    'Infusión caliente filtrante o de hoja natural. Refrescante y digestiva.',
    3.50,
    'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600',
    'a0000001-0000-0000-0000-000000000005',
    false,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000041',
    'Frutos rojos',
    'Tisana frutal caliente. Aromática y llena de sabor.',
    4.00,
    'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600',
    'a0000001-0000-0000-0000-000000000005',
    false,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000042',
    'Hierba Luisa',
    'Infusión caliente tradicional. Cítrica y relajante.',
    3.50,
    'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600',
    'a0000001-0000-0000-0000-000000000005',
    true,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000043',
    'Manzanilla',
    'Infusión clásica relajante. Suave y reconfortante.',
    3.00,
    'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600',
    'a0000001-0000-0000-0000-000000000005',
    false,
    NOW() - INTERVAL '5 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000044',
    'Té Verde',
    'Infusión antioxidante estándar. Ligera y revitalizante.',
    3.50,
    'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600',
    'a0000001-0000-0000-0000-000000000005',
    true,
    NOW() - INTERVAL '4 days'
  );

-- ============================================================
-- INGREDIENTES Y TAMAÑOS — Detalles extra para bebidas e infusiones
-- ============================================================

-- === BEBIDAS ===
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

-- === INFUSIONES ===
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
