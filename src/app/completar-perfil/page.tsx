"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HandHeart, LoaderCircle, MapPin, Phone, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth, supabase } from "@/context/AuthContext";
import { DELIVERY_DISTRICTS, type DeliveryDistrict } from "@/lib/delivery";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { cn } from "@/lib/utils";

type Status = "checking" | "complete" | "incomplete";

export default function CompletarPerfilPage() {
  const router = useRouter();
  const { user, initialized } = useAuth();
  const [status, setStatus] = useState<Status>("checking");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState<DeliveryDistrict>(DELIVERY_DISTRICTS[0]);
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialized && !user) {
      router.replace("/auth");
      return;
    }
    if (!user) return;
    let active = true;
    void supabase
      .from("profiles")
      .select("full_name, phone, address, district")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setFullName(
          (data?.full_name as string | null) ??
            user.user_metadata?.full_name?.toString() ??
            user.user_metadata?.name?.toString() ??
            ""
        );
        setPhone((data?.phone as string | null) ?? "");
        setAddress((data?.address as string | null) ?? "");
        const savedDistrict = user.user_metadata?.delivery_district;
        if (
          typeof savedDistrict === "string" &&
          DELIVERY_DISTRICTS.includes(savedDistrict as DeliveryDistrict)
        ) {
          setDistrict(savedDistrict as DeliveryDistrict);
        }
        const hasContact = Boolean(data?.phone && data?.address);
        setStatus(hasContact ? "complete" : "incomplete");
      });
    return () => {
      active = false;
    };
  }, [initialized, user, router]);

  useEffect(() => {
    if (status === "complete") router.replace("/perfil");
  }, [status, router]);

  if (!initialized || status === "checking" || status === "complete" || !user) {
    return (
      <div className="mx-auto flex min-h-96 max-w-md items-center justify-center px-4">
        <LoaderCircle className="size-6 animate-spin text-primary" aria-hidden="true" />
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    const normalizedPhone = phone.replace(/\D/g, "");
    if (fullName.trim().length < 2) return toast.error("Ingresa tu nombre completo.");
    if (normalizedPhone.length !== 9) return toast.error("Ingresa un teléfono peruano de 9 dígitos.");
    if (address.trim().length < 5) return toast.error("Ingresa una dirección más detallada.");

    setSaving(true);
    try {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: user.id,
          full_name: fullName.trim(),
          phone: normalizedPhone,
          address: address.trim(),
        },
        { onConflict: "id" }
      );
      if (profileError) throw new Error(profileError.message);

      const { error: authError } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          full_name: fullName.trim(),
          delivery_district: district,
        },
      });
      if (authError) throw new Error(authError.message);

      toast.success("¡Perfil completado! Ya puedes pedir delivery.");
      router.push("/perfil");
    } catch (error) {
      const message = getAuthErrorMessage(error instanceof Error ? error.message : "");
      toast.error(message || "No pudimos guardar tus datos. Inténtalo nuevamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-10 sm:px-6 sm:py-14">
      <div className="overflow-hidden rounded-[2rem] border border-primary/15 bg-card shadow-[0_28px_90px_-52px_color-mix(in_oklch,var(--foreground)_55%,transparent)]">
        <div className="bg-[#8a421d] px-7 py-8 text-white">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10">
            <HandHeart className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold leading-tight sm:text-3xl">
            ¡Bienvenido a Llau Dì!
          </h1>
          <p className="mt-2 text-sm leading-6 text-white/80">
            Solo faltan estos datos para que puedas pedir delivery y agilizar tus compras.
          </p>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5 px-7 py-7" noValidate>
          <div>
            <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-foreground">
              Nombre completo
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted-foreground">
                <UserRound className="size-4" aria-hidden="true" />
              </span>
              <Input
                id="fullName"
                name="name"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Ej.: María Quispe"
                className="h-12 rounded-xl pl-11"
                disabled={saving}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-medium text-foreground">
              Teléfono <span className="text-xs text-muted-foreground">(9 dígitos, sin código de país)</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted-foreground">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              <Input
                id="phone"
                name="tel"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={11}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="999 999 999"
                className="h-12 rounded-xl pl-11"
                disabled={saving}
                required
              />
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-foreground">Distrito de entrega</legend>
            <div className="grid grid-cols-2 gap-3">
              {DELIVERY_DISTRICTS.map((deliveryDistrict) => {
                const selected = district === deliveryDistrict;
                return (
                  <button
                    key={deliveryDistrict}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDistrict(deliveryDistrict)}
                    disabled={saving}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-[#8a421d] bg-[#8a421d] text-white"
                        : "border-border/70 bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <MapPin className="size-4" aria-hidden="true" /> {deliveryDistrict}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="address" className="mb-2 block text-sm font-medium text-foreground">
              Dirección de entrega
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted-foreground">
                <MapPin className="size-4" aria-hidden="true" />
              </span>
              <Input
                id="address"
                name="address"
                autoComplete="street-address"
                maxLength={200}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Ej.: Av. Díaz Bárcenas 123"
                className="h-12 rounded-xl pl-11"
                disabled={saving}
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="h-12 w-full rounded-xl bg-[#8a421d] text-white hover:bg-[#743718]"
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
            ) : (
              <Save data-icon="inline-start" aria-hidden="true" />
            )}
            {saving ? "Guardando…" : "Guardar y continuar"}
          </Button>

          <button
            type="button"
            onClick={() => router.push("/perfil")}
            className="w-full rounded-lg py-1 text-center text-xs text-muted-foreground transition-colors hover:text-foreground"
            disabled={saving}
          >
            Quizás después, ir a mi perfil
          </button>
        </form>
      </div>
    </main>
  );
}