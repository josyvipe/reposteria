"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Trash2, X, Percent, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  getAdminCoupons,
  createAdminCoupon,
  updateAdminCoupon,
  deleteAdminCoupon,
  type CouponInput,
} from "@/lib/admin";
import { formatCurrency } from "@/lib/format";
import type { Coupon } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CouponFormState {
  code: string;
  type: "percent" | "fixed";
  value: string;
  min_order: string;
  max_discount: string;
  usage_limit: string;
  active: boolean;
  starts_at: string;
  expires_at: string;
}

const EMPTY_FORM: CouponFormState = {
  code: "",
  type: "percent",
  value: "",
  min_order: "0",
  max_discount: "",
  usage_limit: "",
  active: true,
  starts_at: "",
  expires_at: "",
};

function toLocalInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export default function AdminCuponesPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CouponFormState>(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    getAdminCoupons()
      .then((data) => {
        if (active) setCoupons(data);
      })
      .catch((error) => {
        if (active) toast.error(error instanceof Error ? error.message : "No se pudieron cargar los cupones.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(coupon: Coupon) {
    setEditing(coupon);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: String(coupon.value),
      min_order: String(coupon.min_order),
      max_discount: coupon.max_discount === null ? "" : String(coupon.max_discount),
      usage_limit: coupon.usage_limit === null ? "" : String(coupon.usage_limit),
      active: coupon.active,
      starts_at: toLocalInput(coupon.starts_at),
      expires_at: toLocalInput(coupon.expires_at),
    });
    setShowForm(true);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    const value = Number.parseFloat(form.value);
    if (!Number.isFinite(value) || value <= 0) return toast.error("Ingresa un valor de descuento válido.");
    if (form.type === "percent" && value > 100) return toast.error("El porcentaje no puede superar 100.");

    const payload: CouponInput = {
      code: form.code,
      type: form.type,
      value,
      min_order: Number.parseFloat(form.min_order) || 0,
      max_discount: form.max_discount.trim() === "" ? null : Number.parseFloat(form.max_discount),
      usage_limit: form.usage_limit.trim() === "" ? null : Number.parseInt(form.usage_limit, 10),
      active: form.active,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
    };

    setSaving(true);
    try {
      if (editing) {
        const updated = await updateAdminCoupon(editing.id, payload);
        setCoupons((prev) => prev.map((c) => (c.id === editing.id ? updated : c)));
        toast.success("Cupón actualizado.");
      } else {
        const created = await createAdminCoupon(payload);
        setCoupons((prev) => [created, ...prev]);
        toast.success("Cupón creado.");
      }
      setShowForm(false);
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el cupón.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(coupon: Coupon) {
    if (!window.confirm(`¿Eliminar el cupón "${coupon.code}"?`)) return;
    try {
      await deleteAdminCoupon(coupon.id);
      setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
      toast.success("Cupón eliminado.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo eliminar el cupón.");
    }
  }

  async function toggleActive(coupon: Coupon) {
    try {
      const updated = await updateAdminCoupon(coupon.id, { active: !coupon.active });
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? updated : c)));
      toast.success(updated.active ? `Cupón "${updated.code}" activado.` : `Cupón "${updated.code}" desactivado.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo actualizar el cupón.");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Cupones</h1>
          <p className="mt-1 text-sm text-muted-foreground">Crea códigos de descuento para tus clientes.</p>
        </div>
        <Button onClick={startCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" /> Nuevo cupón
        </Button>
      </header>

      {showForm && (
        <form
          onSubmit={(event) => void handleSave(event)}
          className="rounded-3xl border border-primary/15 bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold">
              {editing ? `Editar cupón ${editing.code}` : "Nuevo cupón"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Cerrar formulario"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Código *">
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="Ej.: BIENVENIDA10"
                maxLength={24}
                required
              />
            </Field>
            <Field label="Tipo *">
              <div className="grid grid-cols-2 gap-2">
                {(["percent", "fixed"] as const).map((type) => {
                  const isSelected = form.type === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setForm({ ...form, type })}
                      className={cn(
                        "flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-sm font-medium transition-colors",
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      )}
                    >
                      {type === "percent" ? <Percent className="size-3.5" aria-hidden="true" /> : <TicketPercent className="size-3.5" aria-hidden="true" />}
                      {type === "percent" ? "Porcentaje" : "Monto fijo"}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label={form.type === "percent" ? "Valor (%) *" : "Valor (S/) *"}>
              <Input
                type="number"
                min="0"
                step="0.1"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                placeholder="Ej.: 10"
                required
              />
            </Field>
            <Field label="Monto mínimo de compra (S/)" hint="Subtotal desde el que aplica">
              <Input
                type="number"
                min="0"
                step="0.5"
                value={form.min_order}
                onChange={(e) => setForm({ ...form, min_order: e.target.value })}
              />
            </Field>
            <Field label="Tope máximo de descuento (S/)" hint="Opcional, para porcentajes">
              <Input
                type="number"
                min="0"
                step="0.5"
                value={form.max_discount}
                onChange={(e) => setForm({ ...form, max_discount: e.target.value })}
                placeholder="Vacío = sin tope"
              />
            </Field>
            <Field label="Límite de usos" hint="Vacío = sin límite">
              <Input
                type="number"
                min="1"
                step="1"
                value={form.usage_limit}
                onChange={(e) => setForm({ ...form, usage_limit: e.target.value })}
                placeholder="Ej.: 100"
              />
            </Field>
            <Field label="Inicio de vigencia">
              <Input
                type="datetime-local"
                value={form.starts_at}
                onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
              />
            </Field>
            <Field label="Fin de vigencia">
              <Input
                type="datetime-local"
                value={form.expires_at}
                onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
              />
            </Field>
          </div>

          <label className="mt-4 flex w-fit items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="size-4 rounded border-border/60 accent-primary"
            />
            Cupón activo
          </label>

          <div className="mt-5 flex items-center gap-2">
            <Button type="submit" disabled={saving} className="gap-1.5">
              {saving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
              {editing ? "Guardar cambios" : "Crear cupón"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditing(null); }}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" /> Cargando cupones…
        </p>
      ) : coupons.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/70 px-6 py-12 text-center text-sm text-muted-foreground">
          Aún no hay cupones. Crea el primero con el botón “Nuevo cupón”.
        </p>
      ) : (
        <ul className="divide-y divide-border/50 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
          {coupons.map((coupon) => {
            const expired =
              coupon.expires_at && new Date(coupon.expires_at) < new Date() ? true : false;
            return (
              <li key={coupon.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <TicketPercent className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-sm font-bold tracking-wide text-foreground">{coupon.code}</p>
                    <Badge variant={coupon.active ? "default" : "outline"} className="text-[0.65rem]">
                      {coupon.active ? "Activo" : "Inactivo"}
                    </Badge>
                    {expired && coupon.active && (
                      <Badge variant="destructive" className="text-[0.65rem]">Vencido</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {coupon.type === "percent"
                      ? `${Number(coupon.value)}% de descuento`
                      : `${formatCurrency(Number(coupon.value))} de descuento`}
                    {Number(coupon.min_order) > 0 && ` · desde ${formatCurrency(Number(coupon.min_order))}`}
                    {coupon.usage_limit !== null && ` · usos ${coupon.used_count}/${coupon.usage_limit}`}
                    {coupon.expires_at &&
                      ` · vence ${new Date(coupon.expires_at).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" })}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button variant="outline" size="sm" onClick={() => void toggleActive(coupon)}>
                    {coupon.active ? "Desactivar" : "Activar"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => startEdit(coupon)} className="gap-1">
                    <Pencil className="size-3.5" aria-hidden="true" /> Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleDelete(coupon)}
                    className="gap-1 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" /> Eliminar
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(className)}>
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div className="mt-0.5">{children}</div>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}