import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pago Cancelado | Llau Dì",
  description: "El pago fue cancelado. Puedes intentar nuevamente.",
};

export default function PagoCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
        <svg className="size-8 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
        Pago Cancelado
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        El proceso de pago fue cancelado. Si lo deseas, puedes intentar nuevamente.
      </p>
      <Link
        href="/productos"
        className="mt-8 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Volver a la Tienda
      </Link>
    </div>
  );
}
