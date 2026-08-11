"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  ShoppingBasket,
  FolderTree,
  Percent,
  LoaderCircle,
  ShieldAlert,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const adminLinks = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/admin/pedidos", label: "Pedidos", icon: ClipboardList, exact: false },
  { href: "/admin/productos", label: "Productos", icon: ShoppingBasket, exact: false },
  { href: "/admin/categorias", label: "Categorías", icon: FolderTree, exact: false },
  { href: "/admin/cupones", label: "Cupones", icon: Percent, exact: false },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading, initialized } = useAuth();
  const pathname = usePathname();

  if (!initialized || loading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4">
        <p className="flex items-center text-sm text-muted-foreground">
          <LoaderCircle className="mr-2 size-5 animate-spin" aria-hidden="true" /> Verificando acceso…
        </p>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl px-4 py-16">
        <div className="w-full rounded-3xl border border-border/60 bg-card p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted">
            <ShieldAlert className="size-7 text-muted-foreground" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-2xl font-semibold">Acceso restringido</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Esta sección es únicamente para administradores del negocio. Si crees que necesitas acceso,
            contacta al equipo y solicita que te asignen el rol de administrador.
          </p>
          <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80">
            <ArrowLeft className="size-4" aria-hidden="true" /> Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:flex lg:items-start lg:gap-8 lg:px-8">
      <aside className="mb-6 lg:sticky lg:top-20 lg:mb-0 lg:w-60 lg:shrink-0">
        <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
          <p className="px-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Panel de administración
          </p>
          <nav className="mt-3 space-y-1" aria-label="Navegación del administrador">
            {adminLinks.map((link) => {
              const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 text-[#7d3b1a] dark:text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <link.icon className="size-4" aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}
            <div className="my-2 border-t border-border/50" />
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Ver la tienda
            </Link>
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {children}
      </div>
    </div>
  );
}