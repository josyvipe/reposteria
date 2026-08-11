"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Menu, ChevronDown, Truck, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import CartSheet from "@/components/CartSheet";
import SearchNav from "@/components/SearchNav";
import { useState, useEffect, useRef } from "react";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Productos" },
  { href: "/sobre-nosotros", label: "Sobre nosotros" },
];

const legalLinks = [
  { href: "/terminos", label: "Términos y Condiciones" },
  { href: "/privacidad", label: "Política de Privacidad" },
  { href: "/cookies", label: "Política de Cookies" },
];

export default function Navbar() {
  const { totalItems } = useCart();
  const { user, isAdmin, loading, signOut } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScroll = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      const scrollingDown = current > lastScroll.current;
      if (scrollingDown && current > 60) {
        setVisible(false);
      } else {
        setVisible(true);
      }
      lastScroll.current = current;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/90 shadow-[0_1px_0_rgba(0,0,0,0.02)] backdrop-blur-xl transition-transform duration-300"
      style={{ transform: visible ? "translateY(0)" : "translateY(-100%)" }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex size-8 items-center justify-center rounded-full border border-primary/20 bg-primary/10 font-heading text-sm font-bold text-primary transition-transform duration-300 group-hover:rotate-6">
            Dí
          </span>
          <span className="font-heading text-xl font-bold tracking-tight text-foreground">
            Llau Dí
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <div className="group relative">
            <button type="button" className="flex items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Legal
              <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
            </button>
            <div className="invisible absolute left-0 top-full mt-2 w-56 translate-y-1 rounded-xl border border-border/50 bg-background/95 opacity-0 shadow-xl backdrop-blur-xl transition-[opacity,transform,visibility] duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="py-2">
                {legalLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <SearchNav className="hidden w-56 lg:w-64 xl:block" />
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-label="Buscar productos"
            onClick={() => router.push("/productos")}
          >
            <Search className="size-5" aria-hidden="true" />
          </Button>
          <span className="hidden items-center gap-1.5 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary lg:inline-flex">
            <Truck className="size-3.5" aria-hidden="true" />
            Delivery S/ 5
          </span>
          {!loading && (
            user ? (
              <div className="relative group">
                <button type="button" className="flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                    {(user.user_metadata?.full_name ?? user.email ?? "?")[0].toUpperCase()}
                  </div>
                  <span className="hidden sm:inline">{user.user_metadata?.full_name ?? user.email}</span>
                </button>
                <div className="invisible absolute right-0 top-full mt-2 w-48 translate-y-1 rounded-xl border border-border/50 bg-background/95 opacity-0 shadow-xl backdrop-blur-xl transition-[opacity,transform,visibility] duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="py-2">
                    {isAdmin ? (
                      <Link href="/admin" className="block px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                        Panel de administración
                      </Link>
                    ) : (
                      <>
                        <Link href="/perfil" className="block px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          Mi Perfil
                        </Link>
                        <Link href="/pedidos" className="block px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          Mis Pedidos
                        </Link>
                      </>
                    )}
                    <div className="my-1 border-t border-border/40" />
                    <button
                      type="button"
                      onClick={() => signOut()}
                      className="block w-full px-4 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/auth" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                Iniciar Sesión
              </Link>
            )
          )}

          <Sheet>
            <SheetTrigger
              aria-label={totalItems > 0 ? `Abrir carrito, ${totalItems} productos` : "Abrir carrito"}
              className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ShoppingBag className="size-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {totalItems}
                </span>
              )}
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-lg">
              <CartSheet />
            </SheetContent>
          </Sheet>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-border/40 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-3 border-t border-border/40 pt-3">
              <span className="mb-2 block text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
                Legal
              </span>
              {legalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-2 flex flex-col gap-3 border-t border-border/40 pt-3">
              {!loading && !user && (
                <Link
                  href="/auth"
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setMobileOpen(false)}
                >
                  Iniciar Sesión
                </Link>
              )}
              {!loading && user && (
                <>
                  {isAdmin ? (
                    <Link href="/admin" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMobileOpen(false)}>
                      Panel de administración
                    </Link>
                  ) : (
                    <>
                      <Link href="/perfil" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMobileOpen(false)}>
                        Mi Perfil
                      </Link>
                      <Link href="/pedidos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMobileOpen(false)}>
                        Mis Pedidos
                      </Link>
                    </>
                  )}
                  <button type="button" onClick={() => { signOut(); setMobileOpen(false); }} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground text-left">
                    Cerrar Sesión
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
