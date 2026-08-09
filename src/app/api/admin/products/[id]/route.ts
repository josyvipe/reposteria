import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";

export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ id: string }>;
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

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Falta el id del producto." }, { status: 400 });

  const body = (await request.json().catch(() => null)) as ProductBody | null;
  if (!body) return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });

  const update: Record<string, unknown> = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim().length < 2) {
      return NextResponse.json({ error: "El nombre debe tener al menos 2 caracteres." }, { status: 400 });
    }
    update.name = body.name.trim();
  }
  if (body.price !== undefined) {
    if (typeof body.price !== "number" || body.price <= 0) {
      return NextResponse.json({ error: "Ingresa un precio válido." }, { status: 400 });
    }
    update.price = body.price;
  }
  if (body.description !== undefined) update.description = typeof body.description === "string" ? body.description.trim() : null;
  if (body.image_url !== undefined) update.image_url = typeof body.image_url === "string" ? body.image_url.trim() : null;
  if (body.category_id !== undefined) update.category_id = typeof body.category_id === "string" ? body.category_id : null;
  if (body.featured !== undefined) update.featured = body.featured === true;
  if (body.ingredients !== undefined) update.ingredients = typeof body.ingredients === "string" ? body.ingredients.trim() : null;
  if (body.size_options !== undefined) update.size_options = Array.isArray(body.size_options) ? body.size_options : null;
  if (body.stock !== undefined) {
    update.stock =
      typeof body.stock === "number" && Number.isInteger(body.stock) && body.stock >= 0
        ? body.stock
        : null;
  }

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("products")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("[admin/products] Update error:", error);
    return NextResponse.json({ error: "No se pudo actualizar el producto." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });

  revalidateCatalog();
  return NextResponse.json(data);
}

function revalidateCatalog() {
  try {
    revalidatePath("/productos", "page");
    revalidatePath("/", "layout");
  } catch {
    // No crítico en desarrollo
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Falta el id del producto." }, { status: 400 });

  const supabase = getServiceClient();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    console.error("[admin/products] Delete error:", error);
    return NextResponse.json({ error: "No se pudo eliminar el producto." }, { status: 500 });
  }
  revalidateCatalog();
  return NextResponse.json({ ok: true });
}