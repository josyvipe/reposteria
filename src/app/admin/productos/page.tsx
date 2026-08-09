"use client";

import { useEffect, useState } from "react";
import {
  LoaderCircle,
  Plus,
  Pencil,
  Trash2,
  Star,
  X,
  PackageX,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  getAdminProducts,
  getAdminCategories,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  type ProductInput,
} from "@/lib/admin";
import { formatCurrency } from "@/lib/format";
import { isOutOfStock, isLowStock } from "@/lib/stock";
import type { Product, Category } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductFormState {
  name: string;
  category_id: string;
  price: string;
  stock: string;
  description: string;
  ingredients: string;
  image_url: string;
  featured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  category_id: "",
  price: "",
  stock: "",
  description: "",
  ingredients: "",
  image_url: "",
  featured: false,
};

export default function AdminProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    Promise.all([getAdminProducts(), getAdminCategories()])
      .then(([productsData, categoriesData]) => {
        if (!active) return;
        setProducts(productsData);
        setCategories(categoriesData);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(error instanceof Error ? error.message : "No se pudieron cargar los productos.");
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

  function startEdit(product: Product) {
    setEditing(product);
    setForm({
      name: product.name,
      category_id: product.category_id ?? "",
      price: String(product.price),
      stock: product.stock === null ? "" : String(product.stock),
      description: product.description ?? "",
      ingredients: product.ingredients ?? "",
      image_url: product.image_url ?? "",
      featured: product.featured,
    });
    setShowForm(true);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Ingresa un nombre de al menos 2 caracteres.");
    const price = Number.parseFloat(form.price);
    if (!Number.isFinite(price) || price <= 0) return toast.error("Ingresa un precio válido.");
    const stock = form.stock.trim() === "" ? null : Number.parseInt(form.stock, 10);
    if (stock !== null && (!Number.isInteger(stock) || Number(stock) < 0)) {
      return toast.error("El stock debe ser un número entero mayor o igual a 0.");
    }

    const payload: ProductInput = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price,
      image_url: form.image_url.trim() || null,
      category_id: form.category_id || null,
      featured: form.featured,
      stock,
      ingredients: form.ingredients.trim() || null,
      size_options: null,
    };

    setSaving(true);
    try {
      if (editing) {
        const updated = await updateAdminProduct(editing.id, payload);
        setProducts((prev) => prev.map((p) => (p.id === editing.id ? updated : p)));
        toast.success("Producto actualizado.");
      } else {
        const created = await createAdminProduct(payload);
        setProducts((prev) => [created, ...prev]);
        toast.success("Producto creado.");
      }
      setShowForm(false);
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el producto.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`¿Eliminar el producto "${product.name}"?`)) return;
    try {
      await deleteAdminProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.success("Producto eliminado.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo eliminar el producto.");
    }
  }

  async function toggleFeatured(product: Product) {
    try {
      const updated = await updateAdminProduct(product.id, { featured: !product.featured });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo actualizar el producto.");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Productos</h1>
          <p className="mt-1 text-sm text-muted-foreground">Crea, edita y controla el stock de tu catálogo.</p>
        </div>
        <Button onClick={startCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" /> Nuevo producto
        </Button>
      </header>

      {showForm && (
        <form
          onSubmit={(event) => void handleSave(event)}
          className="rounded-3xl border border-primary/15 bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold">
              {editing ? "Editar producto" : "Nuevo producto"}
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
            <Field label="Nombre *">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej.: Cheese cake" required />
            </Field>
            <Field label="Precio (S/) *">
              <Input
                type="number"
                min="0"
                step="0.1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                required
              />
            </Field>
            <Field label="Stock" hint="Vacío = sin límite">
              <Input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="0 = agotado"
              />
            </Field>
            <Field label="Categoría">
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">Sin categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Imagen (URL)">
              <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://…" />
            </Field>
            <Field label="Ingredientes">
              <Input value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} placeholder="Frutas de estación" />
            </Field>
            <Field label="Descripción" className="sm:col-span-2 lg:col-span-3">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                placeholder="Descripción para el catálogo…"
              />
            </Field>
          </div>

          <label className="mt-4 flex w-fit items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="size-4 rounded border-border/60 accent-primary"
            />
            Mostrar como destacado en la home
          </label>

          <div className="mt-5 flex items-center gap-2">
            <Button type="submit" disabled={saving} className="gap-1.5">
              {saving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
              {editing ? "Guardar cambios" : "Crear producto"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditing(null); }}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" /> Cargando productos…
        </p>
      ) : products.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/70 px-6 py-12 text-center text-sm text-muted-foreground">
          Aún no hay productos en el catálogo.
        </p>
      ) : (
        <ul className="divide-y divide-border/50 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
          {products.map((product) => {
            const categoryName = categories.find((c) => c.id === product.category_id)?.name;
            return (
              <li key={product.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {product.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.image_url} alt="" className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground/50">
                      <PackageX className="size-5" aria-hidden="true" />
                    </div>
                  )}
                  {isOutOfStock(product) && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-[0.6rem] font-bold uppercase text-white">
                      Agotado
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold">{product.name}</p>
                    {product.featured && (
                      <Badge variant="outline" className="gap-1 text-[0.65rem]">
                        <Star className="size-3" aria-hidden="true" /> Destacado
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {categoryName ?? "Sin categoría"} · {formatCurrency(Number(product.price))}
                  </p>
                </div>

                <Badge
                  variant={isOutOfStock(product) ? "destructive" : isLowStock(product) ? "outline" : "default"}
                  className="shrink-0"
                >
                  {product.stock === null ? "Sin límite" : isOutOfStock(product) ? "Agotado" : `${product.stock} uds`}
                </Badge>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button variant="outline" size="sm" onClick={() => void toggleFeatured(product)} className="gap-1">
                    <Star className="size-3.5" aria-hidden="true" />
                    {product.featured ? "Quitar" : "Destacar"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => startEdit(product)} className="gap-1">
                    <Pencil className="size-3.5" aria-hidden="true" /> Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleDelete(product)}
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
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}