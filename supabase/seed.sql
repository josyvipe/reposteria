-- ============================================================
-- SCRIPT DE INSERCIÓN — Dulce Copas
-- Ejecutar en el SQL Editor de Supabase
-- ============================================================

-- Limpiar datos existentes (opcional, ejecuta con cuidado)
-- DELETE FROM products;
-- DELETE FROM categories;

-- ============================================================
-- CATEGORÍAS
-- ============================================================
INSERT INTO categories (id, name, slug, description, image_url) VALUES
  ('a0000001-0000-0000-0000-000000000001', 'Vasos de Crema',       'vasos-de-crema',    'Irresistibles capas de crema suave con toppings únicos',          'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600'),
  ('a0000001-0000-0000-0000-000000000002', 'Leche y Natillas',     'leche-y-natillas',  'Postres cremosos tradicionales con un toque especial',            'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600'),
  ('a0000001-0000-0000-0000-000000000003', 'Copas Heladas',        'copas-heladas',     'Frescas combinaciones de helado con crema y sirope',              'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600'),
  ('a0000001-0000-0000-0000-000000000004', 'Especiales',           'especiales',        'Creaciones exclusivas del chef para paladares exigentes',        'https://images.unsplash.com/photo-1553787434-dd9eb1c386fc?w=600')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PRODUCTOS
-- ============================================================

-- === VASOS DE CREMA (category_id = a0000001-...001) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000001',
    'Vaso Cremoso de Fresa',
    'Fresas frescas bañadas en crema batida con un toque de vainilla, galleta crujiente y salsa de fresa natural.',
    8.50,
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=600',
    'a0000001-0000-0000-0000-000000000001',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000002',
    'Vaso de Chocolate Belga',
    'Chocolate belga fundido con crema espesa, virutas de chocolate negro, fresas y un toque de sal marina.',
    9.50,
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600',
    'a0000001-0000-0000-0000-000000000001',
    true,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000003',
    'Vaso de Dulce de Leche',
    'Dulce de leche artesanal con crema chantilly, nueces caramelizadas, galleta triturada y lluvia de canela.',
    8.00,
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000004',
    'Vaso de Oreo y Crema',
    'Crema batida con trozos de galleta Oreo, ganache de chocolate blanco y un topping de crema de avellanas.',
    8.75,
    'https://images.unsplash.com/photo-1572495641004-28421ae25c8a?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '5 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000005',
    'Vaso de Café y Crema',
    'Crema de café expreso con mascarpone, cacao amargo y un toque de licor de avellanas. Perfecto para after dinner.',
    9.25,
    'https://images.unsplash.com/photo-1558857563-b371033873b8?w=600',
    'a0000001-0000-0000-0000-000000000001',
    true,
    NOW() - INTERVAL '4 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000006',
    'Vaso de Coco y Piña',
    'Crema suave de coco natural con compota de piña caramelizada, coco tostado y un toque de ron.',
    8.50,
    'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '3 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000007',
    'Vaso de Mango con Maracuyá',
    'Crema de mango maduro con coulis de maracuyá, base de galleta María y semillas de chía.',
    8.25,
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '2 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000008',
    'Vaso de Frambuesa y Vainilla',
    'Crema de vainilla bourbon con frambuesas frescas, crumble de almendras y reducción de frutos rojos.',
    9.00,
    'https://images.unsplash.com/photo-1453831362806-3d9127e169a7?w=600',
    'a0000001-0000-0000-0000-000000000001',
    false,
    NOW() - INTERVAL '1 day'
  );

-- === LECHE Y NATILLAS (category_id = a0000001-...002) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000010',
    'Natilla de Caramelo',
    'Suave natilla casera con caramelo artesanal, nube de merengue tostado y escamas de sal.',
    7.25,
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600',
    'a0000001-0000-0000-0000-000000000002',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000011',
    'Leche Merengada',
    'Leche merengada tradicional con canela, limón, clara de huevo montada y un toque de nuez moscada.',
    6.50,
    'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000012',
    'Natilla de Chocolate',
    'Natilla espesa de chocolate negro al 70%, coronada con nata montada y virutas de cacao.',
    7.75,
    'https://images.unsplash.com/photo-1572495641004-28421ae25c8a?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000013',
    'Arroz con Leche Cremoso',
    'Arroz con leche tradicional cocido lentamente con canela, cáscara de limón y un toque de anís.',
    7.00,
    'https://images.unsplash.com/photo-1562007908-17c67e878c88?w=600',
    'a0000001-0000-0000-0000-000000000002',
    true,
    NOW() - INTERVAL '5 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000014',
    'Crema Catalana',
    'Crema catalana con base de leche, yema de huevo, canela y caramelo crujiente en la superficie.',
    8.00,
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '4 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000015',
    'Natilla de Vainilla Bourbon',
    'Natilla de vainilla bourbon con almendras caramelizadas y un hilo de miel de caña.',
    7.50,
    'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '3 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000016',
    'Leche Frita',
    'Leche frita tradicional rebozada, frita y espolvoreada con azúcar y canela. Acompañada de sirope de fresa.',
    7.25,
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600',
    'a0000001-0000-0000-0000-000000000002',
    false,
    NOW() - INTERVAL '2 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000017',
    'Natilla de Coco y Lime',
    'Natilla ligera de leche de coco con ralladura de lima, merengue seco y coco caramelizado.',
    8.25,
    'https://images.unsplash.com/photo-1553787434-dd9eb1c386fc?w=600',
    'a0000001-0000-0000-0000-000000000002',
    true,
    NOW() - INTERVAL '1 day'
  );

-- === COPAS HELADAS (category_id = a0000001-...003) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000020',
    'Copa Tiramisú',
    'Café, mascarpone y cacao en capas perfectas con crema de leche, bizcochos empapados en espresso y licor.',
    9.00,
    'https://images.unsplash.com/photo-1558857563-b371033873b8?w=600',
    'a0000001-0000-0000-0000-000000000003',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000021',
    'Copa Frutos Rojos',
    'Yogurt cremoso, frutos rojos frescos, granola crocante, miel de abeja y hojas de menta.',
    8.75,
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=600',
    'a0000001-0000-0000-0000-000000000003',
    false,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000022',
    'Copa de Helado de Vainilla con Brownie',
    'Helado de vainilla artesanal con trozos de brownie caliente, sirope de chocolate y nata montada.',
    9.50,
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600',
    'a0000001-0000-0000-0000-000000000003',
    false,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000023',
    'Copa de Helado de Dulce de Leche',
    'Helado cremoso de dulce de leche con salsa de caramelo, nueces pecanas y galleta de manteca.',
    9.25,
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600',
    'a0000001-0000-0000-0000-000000000003',
    true,
    NOW() - INTERVAL '5 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000024',
    'Copa de Helado de Mango',
    'Helado de mango natural con coulis de maracuyá, coco rallado y trocitos de mango fresco.',
    8.50,
    'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=600',
    'a0000001-0000-0000-0000-000000000003',
    false,
    NOW() - INTERVAL '4 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000025',
    'Copa de Helado de Pistacho',
    'Helado de pistacho italiano con crema de avellanas, pistachos picados y barquillo artesanal.',
    10.00,
    'https://images.unsplash.com/photo-1572495641004-28421ae25c8a?w=600',
    'a0000001-0000-0000-0000-000000000003',
    false,
    NOW() - INTERVAL '3 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000026',
    'Copa de Helado de Chocolate Suizo',
    'Triple chocolate: helado de chocolate suizo, ganache caliente y virutas de chocolate blanco.',
    10.50,
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600',
    'a0000001-0000-0000-0000-000000000003',
    false,
    NOW() - INTERVAL '2 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000027',
    'Copa de Helado de Té Verde',
    'Helado de matcha con crema de soja, anko (pasta de judía roja) y mochi de arroz.',
    9.75,
    'https://images.unsplash.com/photo-1553787434-dd9eb1c386fc?w=600',
    'a0000001-0000-0000-0000-000000000003',
    true,
    NOW() - INTERVAL '1 day'
  );

-- === ESPECIALES (category_id = a0000001-...004) ===
INSERT INTO products (id, name, description, price, image_url, category_id, featured, created_at) VALUES
  (
    'b0000001-0000-0000-0000-000000000030',
    'Especial Maracuyá',
    'Crema suave de maracuyá con base de galleta, salsa de la fruta, coco rallado y merengue seco.',
    9.25,
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600',
    'a0000001-0000-0000-0000-000000000004',
    true,
    NOW() - INTERVAL '8 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000031',
    'Panna Cotta de Lavanda',
    'Panna cotta infusionada con lavanda, miel de tomillo, frutos rojos y crujiente de almendras.',
    10.00,
    'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600',
    'a0000001-0000-0000-0000-000000000004',
    false,
    NOW() - INTERVAL '7 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000032',
    'Bombón de Crema de Avellanas',
    'Vaso de crema de avellanas con ganache de chocolate negro, praliné casero y crujiente de feuilletine.',
    11.00,
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600',
    'a0000001-0000-0000-0000-000000000004',
    true,
    NOW() - INTERVAL '6 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000033',
    'Mousse de Chocolate Blanco y Frutos Rojos',
    'Mousse aireada de chocolate blanco con coulis de frutos rojos, base de bizcocho genovés y frambuesas liofilizadas.',
    10.50,
    'https://images.unsplash.com/photo-1453831362806-3d9127e169a7?w=600',
    'a0000001-0000-0000-0000-000000000004',
    false,
    NOW() - INTERVAL '5 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000034',
    'Cheesecake de Horchata',
    'Cheesecake cremoso con sabor a horchata valenciana, base de galleta de canela y sirope de chufa.',
    9.75,
    'https://images.unsplash.com/photo-1534352956036-cd81e27dd615?w=600',
    'a0000001-0000-0000-0000-000000000004',
    false,
    NOW() - INTERVAL '4 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000035',
    'Copa de Mascarpone y Café',
    'Mascarpone batido con café expreso, cacao amargo, bizcochos savoiardi y sirope de caramelo salado.',
    10.25,
    'https://images.unsplash.com/photo-1558857563-b371033873b8?w=600',
    'a0000001-0000-0000-0000-000000000004',
    false,
    NOW() - INTERVAL '3 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000036',
    'Crema de Violetas y Frambuesa',
    'Crema floral de violeta con compota de frambuesa, base de almendra y pétalos caramelizados.',
    11.50,
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=600',
    'a0000001-0000-0000-0000-000000000004',
    false,
    NOW() - INTERVAL '2 days'
  ),
  (
    'b0000001-0000-0000-0000-000000000037',
    'Trilogía de Cremas',
    'Tres pequeñas cremas: chocolate, café y vainilla bourbon servidas en un solo vaso con decoraciones geométricas.',
    12.00,
    'https://images.unsplash.com/photo-1553787434-dd9eb1c386fc?w=600',
    'a0000001-0000-0000-0000-000000000004',
    true,
    NOW() - INTERVAL '1 day'
  );
