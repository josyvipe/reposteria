"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Plus, Pencil, Trash2, X, FolderOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  type CategoryInput,
} from "@/lib/admin";
import type { Category } from "@/lib/types";

interface CategoryFormState {
  name: string;
  slug: string;
  description: string;
  image_url: string;
}

const EMPTY_FORM: CategoryFormState = { name: "", slug: "", description: "", image_url: "" };

export default function AdminCategoriasPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    getAdminCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch((error) => {
        if (active) toast.error(error instanceof Error ? error.message : "No se pudieron cargar las categorías.");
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

  function startEdit(category: Category) {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      image_url: category.image_url ?? "",
    });
    setShowForm(true);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Ingresa un nombre de al menos 2 caracteres.");

    const payload: CategoryInput = {
      name: form.name.trim(),
      slug:
        form.slug.trim() ||
        form.name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-"),
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
    };

    setSaving(true);
    try {
      if (editing) {
        const updated = await updateAdminCategory(editing.id, payload);
        setCategories((prev) => prev.map((c) => (c.id === editing.id ? updated : c)));
        toast.success("Categoría actualizada.");
      } else {
        const created = await createAdminCategory(payload);
        setCategories((prev) => [...prev, created]);
        toast.success("Categoría creada.");
      }
      setShowForm(false);
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la categoría.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) return;
    try {
      await deleteAdminCategory(category.id);
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      toast.success("Categoría eliminada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo eliminar la categoría.");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Categorías</h1>
          <p className="mt-1 text-sm text-muted-foreground">Organiza tu catálogo por secciones.</p>
        </div>
        <Button onClick={startCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden="true" /> Nueva categoría
        </Button>
      </header>

      {showForm && (
        <form onSubmit={(event) => void handleSave(event)} className="rounded-3xl border border-primary/15 bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold">
              {editing ? "Editar categoría" : "Nueva categoría"}
            </h2>
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditing(null); }}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Cerrar formulario"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground">Nombre *</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ej.: Postres Personales"
                className="mt-1"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Slug</label>
              <p className="mb-1 mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-0.5"><FolderOpen className="size-3" aria-hidden="true" /> /productos?categoria=</span>
                {form.slug || "—"}
              </p>
              <Input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="postres-personales"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Imagen (URL)</label>
              <Input
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="https://…"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Descripción</label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Repostería y dulces en porciones…"
                className="mt-1"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <Button type="submit" disabled={saving} className="gap-1.5">
              {saving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
              {editing ? "Guardar cambios" : "Crear categoría"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditing(null); }}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" /> Cargando categorías…
        </p>
      ) : categories.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/70 px-6 py-12 text-center text-sm text-muted-foreground">
          Aún no hay categorías creadas.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id} className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-heading text-lg font-semibold">{category.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">/{category.slug}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => startEdit(category)} aria-label={`Editar ${category.name}`}>
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleDelete(category)}
                    aria-label={`Eliminar ${category.name}`}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              {category.description && (
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{category.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}