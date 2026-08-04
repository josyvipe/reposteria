import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Leaf, MapPin, Sparkles, UtensilsCrossed } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description: "Conoce Llau Dí, nuestra propuesta artesanal y el cuidado detrás de cada sabor que preparamos en Abancay.",
  alternates: { canonical: "/sobre-nosotros" },
};

const values = [
  {
    icon: Leaf,
    title: "Ingredientes bien elegidos",
    description: "Buscamos sabores frescos, combinaciones equilibradas y una presentación que también se disfrute con la mirada.",
  },
  {
    icon: UtensilsCrossed,
    title: "Preparación artesanal",
    description: "Cada pedido se prepara con atención a los detalles, respetando el carácter de cada receta.",
  },
  {
    icon: HeartHandshake,
    title: "Atención cercana",
    description: "Queremos que elegir, pedir y recibir tu antojo sea una experiencia sencilla y amable.",
  },
];

export default function SobreNosotrosPage() {
  return (
    <main>
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-primary/15 bg-[#263c2c] text-white shadow-[0_30px_90px_-55px_rgba(24,48,31,0.9)]">
          <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full border border-white/10" />
          <div className="grid min-h-[34rem] lg:grid-cols-[1.08fr_.92fr]">
            <div className="relative z-10 flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em] backdrop-blur-sm">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Nuestra esencia
              </span>
              <h1 className="mt-7 max-w-2xl text-balance font-heading text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                Sabores hechos para compartir momentos.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
                Llau Dí es una propuesta local que reúne postres, desayunos y bebidas preparados con dedicación para acompañar tus días en Abancay.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/productos" className={cn(buttonVariants({ size: "lg" }), "rounded-xl bg-[#d98b42] text-white hover:bg-[#c77a33]")}>
                  Conoce nuestros sabores <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a href="#nuestra-forma" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white")}>
                  Cómo trabajamos
                </a>
              </div>
            </div>

            <div className="relative min-h-80 overflow-hidden border-t border-white/10 lg:min-h-full lg:border-l lg:border-t-0">
              <Image src="/hero-bg.png" alt="Colibrí, símbolo de Llau Dí" fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 42vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#263c2c]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#263c2c]/30" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-[#1b2d20]/70 p-4 backdrop-blur-md sm:bottom-7 sm:left-7 sm:right-auto sm:max-w-xs">
                <p className="font-heading text-xl font-semibold">Pequeños detalles, grandes antojos.</p>
                <p className="mt-1 text-xs leading-5 text-white/70">Una identidad inspirada en lo natural, lo ligero y lo especial de cada momento.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="historia-title">
        <div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:gap-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7d3b1a] dark:text-primary">Quiénes somos</p>
            <h2 id="historia-title" className="mt-3 text-balance font-heading text-4xl font-bold leading-tight sm:text-5xl">Una marca cercana, nacida para endulzar Abancay.</h2>
          </div>
          <div className="space-y-5 text-base leading-8 text-muted-foreground">
            <p>
              Creemos que un buen postre no necesita una ocasión complicada. Puede ser la pausa de media tarde, el cierre de un almuerzo o ese detalle que decides compartir con alguien especial.
            </p>
            <p>
              Por eso reunimos recetas dulces, opciones frescas, desayunos y bebidas en una carta variada, cuidando que cada producto mantenga una presentación limpia y un sabor memorable.
            </p>
            <blockquote className="border-l-2 border-[#d98b42] pl-5 font-heading text-2xl leading-relaxed text-foreground">
              “Queremos convertir un antojo cotidiano en un momento que valga la pena recordar.”
            </blockquote>
          </div>
        </div>
      </section>

      <section id="nuestra-forma" className="scroll-mt-24 border-y border-border/50 bg-muted/35">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7d3b1a] dark:text-primary">Nuestra forma de hacer las cosas</p>
            <h2 className="mt-3 text-balance font-heading text-4xl font-bold">Lo artesanal también se siente en la experiencia.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {values.map(({ icon: Icon, title, description }, index) => (
              <article key={title} className="group relative overflow-hidden rounded-3xl border border-border/60 bg-card p-6 shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg sm:p-7">
                <span className="absolute right-5 top-4 font-heading text-5xl font-bold text-primary/[0.07]">0{index + 1}</span>
                <div className="flex size-12 items-center justify-center rounded-2xl bg-[#263c2c] text-white shadow-md">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-6 font-heading text-2xl font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid overflow-hidden rounded-[2rem] border border-primary/15 bg-card shadow-sm lg:grid-cols-[.9fr_1.1fr]">
          <div className="flex min-h-72 items-center justify-center bg-[#e8c98f] p-8 text-[#263c2c]">
            <div className="relative flex size-52 items-center justify-center rounded-full border border-[#263c2c]/15 sm:size-60">
              <div className="absolute inset-5 rounded-full border border-[#263c2c]/15" />
              <MapPin className="size-16" strokeWidth={1.35} aria-hidden="true" />
              <span className="absolute bottom-10 rounded-full bg-[#263c2c] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white">Abancay</span>
            </div>
          </div>
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7d3b1a] dark:text-primary">Estamos cerca de ti</p>
            <h2 className="mt-3 text-balance font-heading text-4xl font-bold">Delivery en Abancay y Tamburco.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
              Llevamos tu pedido a domicilio por S/ 5 adicionales. También puedes elegir recojo en local desde el carrito.
            </p>
            <div className="mt-7">
              <Link href="/productos" className={cn(buttonVariants({ size: "lg" }), "rounded-xl bg-[#8a421d] text-white hover:bg-[#743718]")}>
                Elegir mi próximo antojo <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
