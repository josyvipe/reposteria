"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, Mail, MapPin, PackageCheck, Phone, Save, Truck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/lib/button-variants";
import { Input } from "@/components/ui/input";
import { useAuth, supabase } from "@/context/AuthContext";
import { DELIVERY_DISTRICTS, getDeliveryDistrictFromProfile, type DeliveryDistrict } from "@/lib/delivery";
import { cn } from "@/lib/utils";

interface ProfileForm {
  fullName: string;
  phone: string;
  district: DeliveryDistrict;
  address: string;
}

export default function PerfilPage() {
  const { user, initialized } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileForm>({ fullName: "", phone: "", district: "Abancay", address: "" });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialized && !user) router.replace("/auth");
  }, [initialized, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    void supabase
      .from("profiles")
      .select("full_name, phone, address")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) toast.error("No pudimos cargar todos los datos del perfil.");
        const savedAddress = data?.address ?? "";
        setProfile({
          fullName: data?.full_name ?? user.user_metadata?.full_name ?? "",
          phone: data?.phone ?? "",
          district: getDeliveryDistrictFromProfile(user.user_metadata?.delivery_district, savedAddress) ?? "Abancay",
          address: savedAddress,
        });
        setLoadingProfile(false);
      });

    return () => { active = false; };
  }, [user]);

  const completion = useMemo(() => {
    const values = [profile.fullName.trim(), profile.phone.trim(), profile.address.trim(), profile.district];
    return Math.round((values.filter(Boolean).length / values.length) * 100);
  }, [profile]);

  if (!initialized || !user) return null;

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return toast.error("Tu sesión terminó. Vuelve a iniciar sesión.");
    const normalizedPhone = profile.phone.replace(/\D/g, "");
    if (profile.fullName.trim().length < 2) return toast.error("Ingresa tu nombre completo.");
    if (normalizedPhone.length !== 9) return toast.error("Ingresa un teléfono peruano de 9 dígitos.");
    if (profile.address.trim().length < 5) return toast.error("Ingresa una dirección más detallada.");

    setSaving(true);
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: profile.fullName.trim(),
      phone: normalizedPhone,
      address: profile.address.trim(),
    }, { onConflict: "id" });

    if (profileError) {
      toast.error("No pudimos guardar el perfil. Inténtalo nuevamente.");
      setSaving(false);
      return;
    }

    const { error: authError } = await supabase.auth.updateUser({
      data: {
        ...user.user_metadata,
        full_name: profile.fullName.trim(),
        delivery_district: profile.district,
      },
    });

    setSaving(false);
    if (authError) return toast.error("Guardamos tus datos, pero no pudimos sincronizar el distrito.");
    setProfile((current) => ({ ...current, phone: normalizedPhone, address: current.address.trim() }));
    toast.success("Perfil y dirección de entrega actualizados.");
  }

  const initials = (profile.fullName || user.email || "L").split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-primary/15 bg-card px-6 py-8 shadow-[0_22px_70px_-48px_color-mix(in_oklch,var(--primary)_70%,transparent)] sm:px-9">
        <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#8a421d] font-heading text-xl font-bold text-white shadow-lg">{initials}</div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7d3b1a] dark:text-primary">Mi cuenta</p>
              <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Mi perfil</h1>
              <p className="mt-1 text-sm text-muted-foreground">Datos personales y dirección habitual.</p>
            </div>
          </div>
          <Link href="/pedidos" className={cn(buttonVariants({ variant: "outline" }), "w-fit rounded-xl")}>
            <PackageCheck className="size-4" aria-hidden="true" /> Ver mis pedidos
          </Link>
        </div>
      </header>

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <section className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm sm:p-7" aria-labelledby="profile-form-title">
          <h2 id="profile-form-title" className="font-heading text-2xl font-semibold">Información personal</h2>
          <p className="mt-1 text-sm text-muted-foreground">Estos datos agilizan el checkout y las entregas.</p>

          {loadingProfile ? (
            <div className="flex min-h-80 items-center justify-center text-sm text-muted-foreground">
              <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" /> Cargando perfil…
            </div>
          ) : (
            <form onSubmit={handleSave} className="mt-7 space-y-6" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileField id="fullName" label="Nombre completo" icon={<UserRound className="size-4" aria-hidden="true" />}>
                  <Input id="fullName" name="name" autoComplete="name" value={profile.fullName} onChange={(event) => setProfile((current) => ({ ...current, fullName: event.target.value }))} placeholder="Ej.: María Quispe" className="h-12 rounded-xl pl-11" disabled={saving} />
                </ProfileField>
                <ProfileField id="email" label="Correo electrónico" icon={<Mail className="size-4" aria-hidden="true" />}>
                  <Input id="email" value={user.email ?? ""} className="h-12 rounded-xl bg-muted/45 pl-11" disabled />
                </ProfileField>
              </div>

              <ProfileField id="phone" label="Teléfono" hint="9 dígitos, sin código de país" icon={<Phone className="size-4" aria-hidden="true" />}>
                <Input id="phone" name="tel" type="tel" inputMode="numeric" autoComplete="tel" maxLength={11} value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} placeholder="999 999 999" className="h-12 rounded-xl pl-11" disabled={saving} />
              </ProfileField>

              <fieldset>
                <legend className="text-sm font-medium text-foreground">Distrito de entrega</legend>
                <p className="mt-1 text-xs text-muted-foreground">Se aplicará automáticamente cuando uses la dirección del perfil.</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {DELIVERY_DISTRICTS.map((district) => {
                    const selected = profile.district === district;
                    return (
                      <button key={district} type="button" aria-pressed={selected} onClick={() => setProfile((current) => ({ ...current, district }))} className={cn("flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? "border-[#8a421d] bg-[#8a421d] text-white" : "border-border/70 bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground")} disabled={saving}>
                        <MapPin className="size-4" aria-hidden="true" /> {district}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <ProfileField id="address" label="Dirección de entrega" hint={`Distrito seleccionado: ${profile.district}`} icon={<MapPin className="size-4" aria-hidden="true" />}>
                <Input id="address" name="address" autoComplete="street-address" maxLength={200} value={profile.address} onChange={(event) => setProfile((current) => ({ ...current, address: event.target.value }))} placeholder="Ej.: Av. Díaz Bárcenas 123" className="h-12 rounded-xl pl-11" disabled={saving} />
              </ProfileField>

              <Button type="submit" size="lg" className="h-12 w-full rounded-xl bg-[#8a421d] text-white hover:bg-[#743718]" disabled={saving}>
                {saving ? <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : <Save data-icon="inline-start" aria-hidden="true" />}
                {saving ? "Guardando…" : "Guardar cambios"}
              </Button>
            </form>
          )}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-20">
          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Perfil completado</p>
              <span className="font-heading text-xl font-bold text-[#7d3b1a] dark:text-primary">{completion}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-[#8a421d] transition-[width] duration-500" style={{ width: `${completion}%` }} /></div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Completa tus datos para reutilizarlos al pedir delivery.</p>
          </div>
          <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-[#7d3b1a] dark:text-primary"><Truck className="size-5" aria-hidden="true" /></div>
            <h2 className="mt-3 font-heading text-lg font-semibold">Delivery más rápido</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">En el carrito selecciona “Usar dirección de mi perfil” y completaremos el distrito y la dirección.</p>
            {completion === 100 && <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="size-4" aria-hidden="true" /> Listo para usar</p>}
          </div>
        </aside>
      </div>
    </main>
  );
}

function ProfileField({ id, label, hint, icon, children }: { id: string; label: string; hint?: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
      <div className="relative mt-2"><span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>{children}</div>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
