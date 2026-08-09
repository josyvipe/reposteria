// Promueve a un usuario (por email) a rol 'admin'.
// Uso: npm run seed:admin -- correo@ejemplo.com
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
}

const email = process.argv[2];
if (!email) {
  throw new Error("Indica el email del usuario: npm run seed:admin -- usuario@correo.com");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: user, error: userError } = await supabase.auth.admin.listUsers();
if (userError) throw userError;

const found = user.users.find(
  (candidate) => candidate.email?.toLowerCase() === email.toLowerCase()
);

if (!found) {
  throw new Error(`No se encontró ningún usuario con email "${email}".`);
}

const { error: profileError } = await supabase.from("profiles").upsert(
  {
    id: found.id,
    full_name: found.user_metadata?.full_name ?? null,
    role: "admin",
  },
  { onConflict: "id" }
);

if (profileError) throw profileError;

console.log(
  `✅ El usuario "${email}" ahora es administrador. Cierra sesión y vuelve a ingresar para ver "Panel de administración" en el menú.`
);