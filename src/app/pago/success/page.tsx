import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pago Exitoso | Llau Dì",
  description: "Tu pago ha sido procesado exitosamente.",
};

export default function PagoSuccessPage() {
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
      <Link
        href="/productos"
        className="mt-8 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Seguir Comprando
      </Link>
    </div>
  );
}
