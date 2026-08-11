import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pago Exitoso | Llau Dì",
  description: "Tu pago ha sido procesado exitosamente.",
};

export default async function PagoSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ external_reference?: string | string[] }>;
}) {
  const params = await searchParams;
  const reference = Array.isArray(params.external_reference)
    ? params.external_reference[0]
    : params.external_reference;
  const orderUrl = reference ? `/pedidos/${reference}` : "/pedidos";

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
        <svg className="size-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
        ¡Pago Exitoso!
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Gracias por tu compra. Te enviaremos un correo con los detalles de tu pedido.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href={orderUrl}
          className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto"
        >
          Ver mi pedido
        </Link>
        <Link
          href="/productos"
          className="inline-flex w-full items-center justify-center rounded-lg border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:w-auto"
        >
          Seguir Comprando
        </Link>
      </div>
    </div>
  );
}