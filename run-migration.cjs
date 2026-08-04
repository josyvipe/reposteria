// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createClient } = require('@supabase/supabase-js');

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  console.log('Populating ingredients and size_options...');
  const updates = [
    ["b0000001-0000-0000-0000-000000000010", "Naranja, manzana, piña, plátano", '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'],
    ["b0000001-0000-0000-0000-000000000011", "Frutas de estación (variable según temporada)", '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'],
    ["b0000001-0000-0000-0000-000000000012", "Naranja natural 100%", '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'],
    ["b0000001-0000-0000-0000-000000000013", "Limón, agua, azúcar, hielo", '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'],
    ["b0000001-0000-0000-0000-000000000014", "Maracuyá, agua, azúcar, hielo", '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'],
    ["b0000001-0000-0000-0000-000000000015", "Limón, hierba luisa, agua, azúcar, hielo", '[{"label": "Vaso pequeño (300ml)", "price_extra": 0}, {"label": "Vaso grande (500ml)", "price_extra": 2.0}]'],
    ["b0000001-0000-0000-0000-000000000040", "Hojas de menta natural", '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'],
    ["b0000001-0000-0000-0000-000000000041", "Frutas rojas deshidratadas, hibisco", '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'],
    ["b0000001-0000-0000-0000-000000000042", "Hierba luisa natural", '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'],
    ["b0000001-0000-0000-0000-000000000043", "Manzanilla natural", '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'],
    ["b0000001-0000-0000-0000-000000000044", "Té verde, antioxidantes naturales", '[{"label": "Taza pequeña (200ml)", "price_extra": 0}, {"label": "Taza grande (350ml)", "price_extra": 1.0}]'],
  ];

  for (const [id, ingredients, sizeOptions] of updates) {
    const { data, error } = await supabase
      .from('products')
      .update({ ingredients, size_options: JSON.parse(sizeOptions) })
      .eq('id', id)
      .select('id, name, ingredients, size_options');
    if (error) console.error(`  ✗ ${id}: ${error.message}`);
    else console.log(`  ✓ ${data[0].name}`);
  }
  console.log('Done!');
}

main().catch(console.error);
