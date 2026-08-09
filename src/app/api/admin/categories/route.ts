import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin, getServiceClient } from "@/lib/server-supabase";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (error) {
    console.error("[admin/categories] Error:", error);
    return NextResponse.json({ error: "No se pudieron cargar las categorías." }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}

interface CategoryBody {
  name?: unknown;
  slug?: unknown;
  description?: unknown;
  image_url?: unknown;
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const body = (await request.json().catch(() => null)) as CategoryBody | null;
  if (!body || typeof body.name !== "string" || body.name.trim().length < 2) {
    return NextResponse.json({ error: "El nombre debe tener al menos 2 caracteres." }, { status: 400 });
  }

  const name = body.name.trim();
  const slug =
    typeof body.slug === "string" && body.slug.trim()
      ? body.slug.trim()
      : slugify(name);

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("categories")
    .insert({
      name,
      slug,
      description: typeof body.description === "string" ? body.description.trim() : null,
      image_url: typeof body.image_url === "string" ? body.image_url.trim() : null,
    })
    .select()
    .single();

  if (error) {
    console.error("[admin/categories] Insert error:", error);
    return NextResponse.json({ error: "No se pudo crear la categoría. Revisa que el slug no se repita." }, { status: 500 });
  }
  revalidateCatalog();
  return NextResponse.json(data, { status: 201 });
}

function revalidateCatalog() {
  try {
    revalidatePath("/productos", "page");
    revalidatePath("/", "layout");
  } catch {
    // No crítico en desarrollo
  }
}