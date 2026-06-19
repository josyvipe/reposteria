"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef } from "react";

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const scrolledPast = -rect.top;
      const progress = Math.min(Math.max(scrolledPast / windowHeight, 0), 1);
      setScrollProgress(progress);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const textReveal = Math.min(Math.max((scrollProgress - 0.05) / 0.25, 0), 1);
  const imgOpacity = Math.max(0.1, 0.85 - scrollProgress * 0.75);
  const overlayOpacity = Math.min(0.7, 0.1 + scrollProgress * 0.6);

  return (
    <section ref={sectionRef} className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 -z-10"
        style={{
          opacity: imgOpacity,
          transform: `translateY(${scrollProgress * 300}px)`,
          willChange: "transform, opacity",
        }}
      >
        <Image
          src="/hero-bg.png"
          alt=""
          fill
          priority
          className="object-contain object-center p-8 sm:p-16"
          sizes="100vw"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-background/50 via-background/30 to-background/80"
        style={{ opacity: overlayOpacity }}
      />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div
            className="font-heading text-7xl font-bold tracking-tight text-foreground sm:text-8xl lg:text-9xl"
            style={{
              opacity: 1 - textReveal * 0.3,
              transform: `translateY(${(1 - textReveal) * -30}px) scale(${0.8 + textReveal * 0.2})`,
              willChange: "transform, opacity",
            }}
          >
            Llau Dì
          </div>

          <div
            style={{
              opacity: textReveal,
              transform: `translateY(${(1 - textReveal) * 80}px)`,
              willChange: "transform, opacity",
            }}
          >
            <div className="mb-6 mt-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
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
                  <ArrowRight className="size-4" aria-hidden="true" />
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
      </div>
    </section>
  );
}
