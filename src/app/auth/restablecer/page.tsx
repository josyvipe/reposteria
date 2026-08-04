import type { Metadata } from "next";
import PasswordResetForm from "@/components/PasswordResetForm";

export const metadata: Metadata = {
  title: "Crear nueva contraseña",
  robots: { index: false, follow: false },
};

export default function RestablecerPasswordPage() {
  return (
    <main className="mx-auto flex min-h-[36rem] w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <PasswordResetForm />
    </main>
  );
}
