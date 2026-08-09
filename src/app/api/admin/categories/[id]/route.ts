import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ id: string }>;
}

interface CategoryBody {
  name?: unknown;
  slug?: unknown;
  description?: unknown;
  image_url?: unknown;
}

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Falta el id de la categoría." }, { status: 400 });

  const body = (await request.json().catch(() => null)) as CategoryBody | null;
  if (!body) return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });

  const update: Record<string, unknown> = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim().length < 2) {
      return NextResponse.json({ error: "El nombre debe tener al menos 2 caracteres." }, { status: 400 });
    }
    update.name = body.name.trim();
  }
  if (body.slug !== undefined) {
    update.slug =
      typeof body.slug === "string" && body.slug.trim() ? body.slug.trim() : slugify(String(update.name ?? ""));
  }
  if (body.description !== undefined) update.description = typeof body.description === "string" ? body.description.trim() : null;
  if (body.image_url !== undefined) update.image_url = typeof body.image_url === "string" ? body.image_url.trim() : null;

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("categories")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("[admin/categories] Update error:", error);
    return NextResponse.json({ error: "No se pudo actualizar la categoría." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Categoría no encontrada." }, { status: 404 });

  revalidateCatalog();
  return NextResponse.json(data);
}

export async function DELETE(request: Request, { params }: Params) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Falta el id de la categoría." }, { status: 400 });

  const supabase = getServiceClient();
  const { data: productCount } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);

  if ((productCount ?? []).length > 0) {
    return NextResponse.json(
      { error: "No se puede eliminar: la categoría tiene productos asociados." },
      { status: 409 }
    );
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    console.error("[admin/categories] Delete error:", error);
    return NextResponse.json({ error: "No se pudo eliminar la categoría." }, { status: 500 });
  }
  revalidateCatalog();
  return NextResponse.json({ ok: true });
}

function revalidateCatalog() {
  try {
    revalidatePath("/productos", "page");
    revalidatePath("/", "layout");
  } catch {
    // No crítico en desarrollo
  }
}