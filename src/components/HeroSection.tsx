import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" />
            Postres artesanales en vaso
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            El Placer en cada{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Cucharada
            </span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Descubre nuestra exclusiva colección de postres en vaso: capas de crema suave, 
            leche merengada, natillas artesanales y creaciones únicas que despertarán tus sentidos.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/productos">
              <Button size="lg" className="gap-2">
                Ver Productos
                <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link href="#categorias">
              <Button variant="outline" size="lg">
                Explorar Categorías
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
