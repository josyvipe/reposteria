"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LoaderCircle, Search, X } from "lucide-react";
import { supabase } from "@/context/AuthContext";
import { slugify } from "@/lib/slug";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

interface SearchProduct {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  description?: string | null;
  category?: { name: string } | null;
}

export default function SearchNav({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void supabase
      .from("products")
      .select("id, name, price, image_url, description, categories(name)")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        const rows = (data ?? []) as Array<{
          id: string;
          name: string;
          price: number;
          image_url: string | null;
          description: string | null;
          categories: { name: string }[] | null;
        }>;
        setProducts(rows.map((row) => ({
          id: row.id,
          name: row.name,
          price: Number(row.price),
          image_url: row.image_url,
          description: row.description,
          category: row.categories?.[0] ?? null,
        })));
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const result = (() => {
    const cleaned = query.trim().toLocaleLowerCase("es");
    if (!cleaned) return [];
    return products
      .filter((product) => {
        const haystack = [
          product.name,
          product.description ?? "",
          product.category?.name ?? "",
        ]
          .join(" ")
          .toLocaleLowerCase("es");
        return haystack.includes(cleaned);
      })
      .slice(0, 6);
  })();

  function submit() {
    const cleaned = query.trim();
    if (!cleaned) return;
    setOpen(false);
    router.push(`/productos?q=${encodeURIComponent(cleaned)}`);
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        inputMode="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            submit();
          }
          if (event.key === "Escape") setOpen(false);
        }}
        aria-label="Buscar postres"
        placeholder="Buscar postres…"
        className="h-10 w-full rounded-xl border border-border/70 bg-background pl-10 pr-9 text-sm text-foreground shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      {query && (
        <button
          type="button"
          onClick={() => {
            setQuery("");
            setOpen(false);
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Limpiar búsqueda"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-border/50 bg-background/95 shadow-2xl backdrop-blur-xl">
          {!loaded ? (
            <p className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Cargando catálogo…
            </p>
          ) : result.length === 0 ? (
            query.trim() ? (
              <div className="px-4 py-6 text-sm text-muted-foreground">
                No encontramos “{query.trim()}”. Prueba con otro nombre.
              </div>
            ) : (
              <div className="px-4 py-6 text-sm text-muted-foreground">
                Escribe el nombre del postre o bebida que buscas.
              </div>
            )
          ) : (
            <ul className="py-1.5">
              {result.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/productos/${slugify(product.name)}`}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-muted"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {product.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {product.category?.name ?? "Postre"}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">
                      {formatCurrency(product.price)}
                    </span>
                  </Link>
                </li>
              ))}
              <li className="border-t border-border/40">
                <button
                  type="button"
                  onClick={submit}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs font-medium text-primary transition-colors hover:bg-muted"
                >
                  <Search className="size-3.5" aria-hidden="true" />
                  Ver todos los resultados
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}