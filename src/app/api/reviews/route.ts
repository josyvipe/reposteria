import { NextResponse } from "next/server";
import { requireUser, getServiceClient } from "@/lib/server-supabase";
import type { Review, ReviewAggregate } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const productId = url.searchParams.get("product_id");
    if (!productId) {
      return NextResponse.json({ error: "Falta product_id." }, { status: 400 });
    }

    const { data, error } = await getServiceClient()
      .from("reviews")
      .select("*, profiles(full_name)")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[reviews] Error:", error);
      return NextResponse.json({ error: "No se pudieron cargar las reseñas." }, { status: 500 });
    }

    const reviews = (data ?? []).map((row) => {
      const { profiles, ...rest } = row as Review & { profiles?: { full_name: string | null } | null };
      return {
        ...rest,
        author_name: profiles?.full_name ?? null,
      };
    });

    let aggregate: ReviewAggregate = { avg: 0, count: 0 };
    if (reviews.length > 0) {
      const total = reviews.reduce((sum, review) => sum + Number(review.rating), 0);
      aggregate = { avg: total / reviews.length, count: reviews.length };
    }

    return NextResponse.json({ reviews, aggregate });
  } catch (error) {
    console.error("[reviews] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = (await request.json().catch(() => null)) as
      | { product_id?: string; rating?: number; comment?: string }
      | null;

    const productId = body?.product_id ?? "";
    const rating = Number(body?.rating);
    const comment = (body?.comment ?? "").toString().trim().slice(0, 500);

    if (!productId) {
      return NextResponse.json({ error: "Falta el producto." }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Selecciona 1 a 5 estrellas." }, { status: 400 });
    }

    const supabase = getServiceClient();
    const { data: product } = await supabase
      .from("products")
      .select("id")
      .eq("id", productId)
      .maybeSingle();
    if (!product) {
      return NextResponse.json({ error: "El producto no existe." }, { status: 404 });
    }

    const { data: review, error: reviewError } = await supabase
      .from("reviews")
      .upsert(
        {
          product_id: productId,
          user_id: auth.userId,
          rating,
          comment: comment || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "product_id,user_id" }
      )
      .select("*, profiles(full_name)")
      .single();

    if (reviewError) {
      console.error("[reviews] Upsert error:", reviewError);
      return NextResponse.json({ error: "No se pudo guardar tu reseña." }, { status: 500 });
    }

    const { profiles, ...rest } = review as Review & { profiles?: { full_name: string | null } | null };
    return NextResponse.json({
      review: { ...rest, author_name: profiles?.full_name ?? null },
    });
  } catch (error) {
    console.error("[reviews] Error:", error);
    return NextResponse.json({ error: "Error del servidor." }, { status: 500 });
  }
}