import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta de Llau Dì o crea una nueva para gestionar tus pedidos.",
  robots: { index: false, follow: true },
};

const benefits = [
  { icon: ShoppingBag, text: "Consulta tus pedidos cuando quieras" },
  { icon: MapPin, text: "Guarda tus datos de entrega" },
  { icon: ShieldCheck, text: "Compra con una cuenta protegida" },
];

export default function AuthPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="grid min-h-[42rem] overflow-hidden rounded-[2rem] border border-border/60 bg-card shadow-[0_28px_90px_-52px_color-mix(in_oklch,var(--foreground)_55%,transparent)] lg:grid-cols-[.95fr_1.05fr]">
        <section className="relative hidden overflow-hidden bg-[#263c2c] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <Image
            src="/hero-bg.png"
            alt=""
            fill
            priority
            className="object-cover opacity-55 mix-blend-luminosity"
            sizes="45vw"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#263c2c]/35 via-[#263c2c]/65 to-[#17251b]/95" />
          <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-6 -top-8 size-52 rounded-full border border-white/10" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.16em] backdrop-blur-sm">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Tu espacio Llau Dì
            </span>
            <h1 className="mt-6 max-w-md text-balance font-heading text-5xl font-bold leading-[1.05]">
              Tus antojos, más cerca de ti.
            </h1>
            <p className="mt-4 max-w-md text-base leading-7 text-white/75">
              Entra a tu cuenta para disfrutar una experiencia de compra más rápida y personalizada.
            </p>
          </div>

          <ul className="relative space-y-3">
            {benefits.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 text-sm text-white/85 backdrop-blur-sm">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/10">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </section>

        <section className="relative flex items-center justify-center px-5 py-9 sm:px-10 sm:py-12 lg:px-14">
          <div className="pointer-events-none absolute right-0 top-0 size-56 rounded-full bg-primary/5 blur-3xl" />
          <AuthForm />
        </section>
      </div>
    </main>
  );
}
