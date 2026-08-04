"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";

export default function PasswordResetForm() {
  const router = useRouter();
  const { user, initialized, updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Usa una contraseña de al menos 8 caracteres.");
    if (password !== confirmation) return setError("Las contraseñas no coinciden.");

    setPending(true);
    const result = await updatePassword(password);
    setPending(false);
    if (result.error) setError(result.error);
    else setCompleted(true);
  }

  if (!initialized) return <LoaderCircle className="size-6 animate-spin text-primary" aria-label="Comprobando enlace" />;

  return (
    <section className="w-full max-w-md rounded-[2rem] border border-border/60 bg-card p-6 shadow-xl sm:p-9">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        {completed ? <CheckCircle2 className="size-6" aria-hidden="true" /> : <KeyRound className="size-6" aria-hidden="true" />}
      </div>
      <h1 className="mt-5 font-heading text-3xl font-bold text-foreground">{completed ? "Contraseña actualizada" : "Crea una nueva contraseña"}</h1>

      {completed ? (
        <div className="mt-4">
          <p className="text-sm leading-6 text-muted-foreground">Tu acceso fue actualizado correctamente.</p>
          <Button className="mt-6 w-full bg-[#8a421d] text-white hover:bg-[#743718]" onClick={() => router.replace("/perfil")}>Continuar a mi perfil</Button>
        </div>
      ) : !user ? (
        <div className="mt-4">
          <p className="text-sm leading-6 text-muted-foreground">Este enlace no es válido o ya venció. Solicita uno nuevo para continuar.</p>
          <Button render={<Link href="/auth" />} variant="outline" className="mt-6 w-full">Volver al acceso</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label htmlFor="newPassword" className="mb-2 block text-sm font-medium">Nueva contraseña</label>
            <div className="relative">
              <Input id="newPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-xl pr-11" disabled={pending} />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="confirmNewPassword" className="mb-2 block text-sm font-medium">Confirmar contraseña</label>
            <Input id="confirmNewPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-12 rounded-xl" disabled={pending} />
          </div>
          {error && <p className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
          <Button type="submit" size="lg" className="w-full bg-[#8a421d] text-white hover:bg-[#743718]" disabled={pending}>
            {pending && <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />}
            {pending ? "Actualizando…" : "Guardar nueva contraseña"}
          </Button>
        </form>
      )}
    </section>
  );
}
