import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { requireEnv } from "./server-env";

let serviceClient: SupabaseClient | null = null;

/** Cliente Supabase con service_role (solo servidor). */
export function getServiceClient(): SupabaseClient {
  if (!serviceClient) {
    const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
    const key = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
    serviceClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return serviceClient;
}

export interface AdminContext {
  userId: string;
  role: "admin";
}

export interface UserContext {
  userId: string;
}

/**
 * Valida que el request venga de un usuario autenticado (cualquier rol).
 * Uso: const auth = await requireUser(request); if (auth instanceof NextResponse) return auth;
 */
export async function requireUser(
  request: Request
): Promise<UserContext | NextResponse> {
  const token =
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token) {
    return NextResponse.json({ error: "Se requiere autenticación." }, { status: 401 });
  }
  const supabase = getServiceClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);
  if (error || !user) {
    return NextResponse.json({ error: "Sesión inválida o expirada." }, { status: 401 });
  }
  return { userId: user.id };
}

/**
 * Valida que el request venga de un usuario admin.
 * Uso: const auth = await requireAdmin(req); if (auth instanceof NextResponse) return auth;
 */
export async function requireAdmin(
  request: Request
): Promise<AdminContext | NextResponse> {
  const token =
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";

  if (!token) {
    return NextResponse.json(
      { error: "Se requiere autenticación." },
      { status: 401 }
    );
  }

  const supabase = getServiceClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return NextResponse.json(
      { error: "Sesión inválida o expirada." },
      { status: 401 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json(
      { error: "No tienes permisos de administrador." },
      { status: 403 }
    );
  }

  return { userId: user.id, role: "admin" };
}