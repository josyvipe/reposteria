import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";

interface HeroSectionProps {
  featuredProduct?: Product;
}

export default function HeroSection({ featuredProduct }: HeroSectionProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/40">
      <div
        aria-hidden="true"
        className="absolute -left-40 top-20 -z-10 size-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-32 bottom-0 -z-10 size-80 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary shadow-sm backdrop-blur">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Hecho artesanalmente en Abancay
          </div>

          <h1 className="text-balance font-heading text-5xl font-bold leading-[0.98] tracking-[-0.04em] text-foreground sm:text-6xl lg:text-7xl">
            Un pequeño lujo,
            <span className="mt-2 block italic text-primary">cucharada a cucharada.</span>
          </h1>

          <p className="mt-7 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Postres, bebidas y desayunos preparados con detalle para convertir cualquier
            momento en algo especial. Pide en línea y recíbelo donde estés.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/productos"
              className={cn(buttonVariants({ size: "lg" }), "h-12 gap-2 px-6 text-base shadow-lg shadow-primary/15")}
            >
              Elegir mi postre
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="#categorias"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 px-6 text-base")}
            >
              Explorar categorías
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              Abancay & Tamburco
            </span>
            <span className="inline-flex items-center gap-2">
              <Truck className="size-4 text-primary" aria-hidden="true" />
              Delivery por S/ 5
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Pago seguro
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
          <div className="absolute -inset-4 -z-10 rotate-2 rounded-[2.5rem] border border-primary/15 bg-primary/5" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/40 bg-muted shadow-2xl shadow-foreground/10">
            {featuredProduct?.image_url ? (
              <Image
                src={featuredProduct.image_url}
                alt={featuredProduct.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
            ) : (
              <Image
                src="/hero-bg.png"
                alt="Identidad visual de Llau Dí"
                fill
                priority
                className="object-contain p-10"
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
            {featuredProduct && (
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                  Recomendación de la casa
                </p>
                <div className="mt-2 flex items-end justify-between gap-4">
                  <h2 className="text-balance font-heading text-3xl font-semibold">
                    {featuredProduct.name}
                  </h2>
                  <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold tabular-nums backdrop-blur-md">
                    {formatCurrency(featuredProduct.price)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
