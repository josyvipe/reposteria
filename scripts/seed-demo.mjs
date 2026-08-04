import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const customers = [
  {
    email: "cliente.abancay@example.com",
    password: "demo123",
    fullName: "Ana de Abancay",
    phone: "983 410 221",
    address: "Av. Núñez 245, Abancay",
    district: "Abancay",
  },
  {
    email: "cliente.tamburco@example.com",
    password: "demo123",
    fullName: "Luis de Tamburco",
    phone: "974 602 118",
    address: "Av. Túpac Amaru 318, Tamburco",
    district: "Tamburco",
  },
];

const { data: existingUsers, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
if (listError) throw listError;

let createdUsers = 0;

for (const customer of customers) {
  let user = existingUsers.users.find((candidate) => candidate.email?.toLowerCase() === customer.email);

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: customer.email,
      password: customer.password,
      email_confirm: true,
      user_metadata: { full_name: customer.fullName, delivery_district: customer.district },
    });
    if (error) throw error;
    user = data.user;
    createdUsers += 1;
  } else {
    const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
      password: customer.password,
      email_confirm: true,
      user_metadata: { full_name: customer.fullName, delivery_district: customer.district },
    });
    if (error) throw error;
    user = data.user;
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: customer.fullName,
    phone: customer.phone,
    address: customer.address,
  }, { onConflict: "id" });
  if (profileError) throw profileError;
}

console.log(`Clientes listos: ${createdUsers} cuentas nuevas y ${customers.length} cuentas confirmadas.`);
