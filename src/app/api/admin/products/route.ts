import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(id, name, slug)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[admin/products] Error:", error);
    return NextResponse.json({ error: "No se pudieron cargar los productos." }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}

interface ProductBody {
  name?: unknown;
  description?: unknown;
  price?: unknown;
  image_url?: unknown;
  category_id?: unknown;
  featured?: unknown;
  stock?: unknown;
  ingredients?: unknown;
  size_options?: unknown;
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json().catch(() => null)) as ProductBody | null;
  if (!body) {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  if (typeof body.name !== "string" || body.name.trim().length < 2) {
    return NextResponse.json({ error: "El nombre debe tener al menos 2 caracteres." }, { status: 400 });
  }
  if (typeof body.price !== "number" || body.price <= 0) {
    return NextResponse.json({ error: "Ingresa un precio válido." }, { status: 400 });
  }

  const stock =
    typeof body.stock === "number" && Number.isInteger(body.stock) && body.stock >= 0
      ? body.stock
      : null;

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      name: body.name.trim(),
      description: typeof body.description === "string" ? body.description.trim() : null,
      price: body.price,
      image_url: typeof body.image_url === "string" ? body.image_url.trim() : null,
      category_id: typeof body.category_id === "string" ? body.category_id : null,
      featured: body.featured === true,
      stock,
      ingredients: typeof body.ingredients === "string" ? body.ingredients.trim() : null,
      size_options: Array.isArray(body.size_options) ? body.size_options : null,
    })
    .select()
    .single();

  if (error) {
    console.error("[admin/products] Insert error:", error);
    return NextResponse.json({ error: "No se pudo crear el producto." }, { status: 500 });
  }

  revalidateCatalog();
  return NextResponse.json(data, { status: 201 });
}

function revalidateCatalog() {
  try {
    revalidatePath("/productos", "page");
    revalidatePath("/", "layout");
  } catch {
    // La revalidación falla en algunos entornos de desarrollo; el catálogo se regenerará igualmente por su TTL.
  }
}