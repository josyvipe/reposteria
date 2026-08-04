import type { ReactNode } from "react";
import Link from "next/link";
import { Cookie, FileText, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type LegalPage = "privacidad" | "terminos" | "cookies";

const legalLinks = [
  { href: "/privacidad", label: "Privacidad", value: "privacidad", icon: ShieldCheck },
  { href: "/terminos", label: "Términos", value: "terminos", icon: FileText },
  { href: "/cookies", label: "Cookies", value: "cookies", icon: Cookie },
] as const;

interface LegalPageShellProps {
  activePage: LegalPage;
  eyebrow: string;
  title: string;
  description: string;
  updated: string;
  icon: ReactNode;
  children: ReactNode;
}

export default function LegalPageShell({
  activePage,
  eyebrow,
  title,
  description,
  updated,
  icon,
  children,
}: LegalPageShellProps) {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-primary/15 bg-card px-6 py-9 shadow-[0_24px_80px_-52px_color-mix(in_oklch,var(--primary)_70%,transparent)] sm:px-10 sm:py-12 lg:px-14">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-64 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative flex max-w-4xl items-start gap-5 sm:gap-7">
          <div className="hidden size-16 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-inner sm:flex">
            {icon}
          </div>
          <div>
            <Badge variant="secondary" className="rounded-full px-3 py-1 text-[0.68rem] uppercase tracking-[0.18em]">
              Información legal
            </Badge>
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-primary">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-balance font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-muted-foreground">
              {description}
            </p>
            <p className="mt-5 inline-flex rounded-full border border-border/70 bg-background/70 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur-sm">
              Última actualización: {updated}
            </p>
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-7 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-20">
          <nav
            aria-label="Documentos legales"
            className="flex gap-2 overflow-x-auto rounded-2xl border border-border/60 bg-card/85 p-2 shadow-sm backdrop-blur lg:flex-col"
          >
            {legalLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activePage === link.value;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 hidden rounded-2xl border border-border/60 bg-muted/35 p-4 text-xs leading-5 text-muted-foreground lg:block">
            <strong className="mb-1 block font-semibold text-foreground">Ámbito del servicio</strong>
            Delivery disponible en los distritos de Abancay y Tamburco, provincia de Abancay.
          </div>
        </aside>

        <article
          className={cn(
            "min-w-0 space-y-4",
            "[&_section]:scroll-mt-24 [&_section]:rounded-2xl [&_section]:border [&_section]:border-border/60 [&_section]:bg-card/80 [&_section]:p-5 [&_section]:shadow-sm sm:[&_section]:p-7",
            "[&_section>h2]:mb-3 [&_section>h2]:font-heading [&_section>h2]:text-xl [&_section>h2]:font-semibold [&_section>h2]:tracking-tight [&_section>h2]:text-foreground",
            "[&_section_h3]:font-heading [&_section_h3]:font-semibold [&_section_h3]:text-foreground",
            "[&_section_p]:text-sm [&_section_p]:leading-7 [&_section_p]:text-muted-foreground",
            "[&_section_strong]:font-semibold [&_section_strong]:text-foreground",
            "[&_section_ul]:mt-3 [&_section_ul]:space-y-2 [&_section_ul]:pl-5 [&_section_ul]:text-sm [&_section_ul]:leading-6 [&_section_ul]:text-muted-foreground",
            "[&_section_li]:pl-1 [&_section_li::marker]:text-primary"
          )}
        >
          {children}
        </article>
      </div>
    </main>
  );
}
