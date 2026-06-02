import type { Product, Category } from "./types";

export const seedCategories: Category[] = [
  {
    id: "1",
    name: "Vasos de Crema",
    slug: "vasos-de-crema",
    description: "Irresistibles capas de crema suave con toppings únicos",
    image_url: null,
  },
  {
    id: "2",
    name: "Leche y Natillas",
    slug: "leche-y-natillas",
    description: "Postres cremosos tradicionales con un toque especial",
    image_url: null,
  },
  {
    id: "3",
    name: "Copas Heladas",
    slug: "copas-heladas",
    description: "Frescas combinaciones de helado con crema y sirope",
    image_url: null,
  },
  {
    id: "4",
    name: "Especiales",
    slug: "especiales",
    description: "Creaciones exclusivas del chef para paladares exigentes",
    image_url: null,
  },
];

export const seedProducts: Product[] = [
  {
    id: "1",
    name: "Vaso Cremoso de Fresa",
    description: "Fresas frescas bañadas en crema batida con un toque de vainilla y galleta crujiente.",
    price: 8.50,
    image_url: null,
    category_id: "1",
    featured: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Natilla de Caramelo",
    description: "Suave natilla casera con caramelo artesanal y nube de merengue tostado.",
    price: 7.25,
    image_url: null,
    category_id: "2",
    featured: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Copa Tiramisú",
    description: "Café, mascarpone y cacao en capas perfectas con crema de leche.",
    price: 9.00,
    image_url: null,
    category_id: "3",
    featured: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Vaso de Chocolate Belga",
    description: "Chocolate belga fundido con crema espesa, virutas de chocolate y fresas.",
    price: 9.50,
    image_url: null,
    category_id: "1",
    featured: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Leche Merengada",
    description: "Leche merengada tradicional con canela, limón y un toque de nuez moscada.",
    price: 6.50,
    image_url: null,
    category_id: "2",
    featured: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "6",
    name: "Copa Frutos Rojos",
    description: "Yogurt cremoso, frutos rojos frescos, granola crocante y miel de abeja.",
    price: 8.75,
    image_url: null,
    category_id: "3",
    featured: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "7",
    name: "Vaso de Dulce de Leche",
    description: "Dulce de leche artesanal con crema chantilly, nueces caramelizadas y galleta.",
    price: 8.00,
    image_url: null,
    category_id: "1",
    featured: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "8",
    name: "Especial Maracuyá",
    description: "Crema suave de maracuyá con base de galleta, salsa de la fruta y coco rallado.",
    price: 9.25,
    image_url: null,
    category_id: "4",
    featured: true,
    created_at: new Date().toISOString(),
  },
];

export async function seedDatabase() {
  const { supabase } = await import("./supabase");

  const { error: catErr } = await supabase.from("categories").upsert(
    seedCategories.map(({ id, name, slug, description, image_url }) => ({
      id, name, slug, description, image_url,
    }))
  );
  if (catErr) console.error("Error seeding categories:", catErr);

  const { error: prodErr } = await supabase.from("products").upsert(
    seedProducts.map(({ id, name, description, price, image_url, category_id, featured, created_at }) => ({
      id, name, description, price, image_url, category_id, featured, created_at,
    }))
  );
  if (prodErr) console.error("Error seeding products:", prodErr);
}
