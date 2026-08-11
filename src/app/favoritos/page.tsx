"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Heart, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import { useAuth, supabase } from "@/context/AuthContext";
import { getFavoriteIds } from "@/lib/favorites";
import type { Product } from "@/lib/types";

export default function FavoritosPage() {
  const { user, initialized } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialized && !user) router.replace("/auth");
  }, [initialized, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void (async () => {
      const ids = await getFavoriteIds(user.id);
      if (!active) return;
      if (ids.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("products")
        .select("*, categories(id, name, slug, description, image_url)")
        .in("id", ids);
      if (!active) return;
      setProducts((data ?? []) as Product[]);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user]);

  if (!initialized || !user) return null;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-primary/15 bg-card px-6 py-8 shadow-[0_22px_70px_-48px_color-mix(in_oklch,var(--primary)_70%,transparent)] sm:px-9">
        <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7d3b1a] dark:text-primary">Mi cuenta</p>
          <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">Mis favoritos</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Guarda los postres que más te gustan y encuéntralos aquí rápido.
          </p>
        </div>
      </header>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" />
          Cargando favoritos…
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/55 px-6 text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <Heart className="size-7 text-primary" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-2xl font-semibold">Aún no tienes favoritos</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Toca el corazón en cualquier postre para guardarlo aquí.
          </p>
          <Button render={<Link href="/productos" />} className="mt-5">
            Explorar productos <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} initialFavorite />
          ))}
        </div>
      )}
    </main>
  );
}