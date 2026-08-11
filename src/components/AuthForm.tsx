"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register" | "forgot";
type FormErrors = Partial<Record<"fullName" | "email" | "password" | "confirmPassword", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthForm() {
  const router = useRouter();
  const { user, initialized, signIn, signUp, signInWithGoogle, resetPassword } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (initialized && user) router.replace("/perfil");
  }, [initialized, user, router]);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrors({});
    setFormError("");
    setSuccessMessage("");
    setPassword("");
    setConfirmPassword("");
  }

  function validate(): boolean {
    const nextErrors: FormErrors = {};
    if (mode === "register" && fullName.trim().length < 2) {
      nextErrors.fullName = "Ingresa tu nombre completo.";
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Ingresa un correo válido.";
    }
    const minimumLength = 6;
    if (mode !== "forgot" && password.length < minimumLength) {
      nextErrors.password = `Usa al menos ${minimumLength} caracteres.`;
    }
    if (mode === "register" && password !== confirmPassword) {
      nextErrors.confirmPassword = "Las contraseñas no coinciden.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");
    if (!validate()) return;

    setPending(true);
    try {
      if (mode === "forgot") {
        const result = await resetPassword(email.trim().toLowerCase());
        if (result.error) setFormError(result.error);
        else setSuccessMessage("Te enviamos un enlace para crear una nueva contraseña. Revisa también la carpeta de spam.");
        return;
      }

      if (mode === "login") {
        const result = await signIn(email.trim().toLowerCase(), password);
        if (result.error) setFormError(result.error);
        else router.replace("/perfil");
        return;
      }

      const result = await signUp(email.trim().toLowerCase(), password, fullName.trim());
      if (result.error) {
        setFormError(result.error);
      } else if (result.needsEmailConfirmation) {
        setSuccessMessage("Tu cuenta fue creada. Revisa tu correo y confirma el enlace para poder ingresar.");
      } else {
        router.replace("/perfil");
      }
    } finally {
      setPending(false);
    }
  }

  if (!initialized || user) {
    return (
      <div className="flex min-h-72 items-center justify-center" aria-label="Comprobando sesión">
        <LoaderCircle className="size-6 animate-spin text-primary" aria-hidden="true" />
      </div>
    );
  }

  const title = mode === "login" ? "Qué gusto verte" : mode === "register" ? "Crea tu cuenta" : "Recupera tu acceso";
  const description = mode === "login"
    ? "Ingresa para consultar tus pedidos y guardar tus datos."
    : mode === "register"
      ? "Regístrate y disfruta una compra más rápida."
      : "Escribe tu correo y te enviaremos un enlace seguro.";

  return (
    <div className="relative w-full max-w-md">
      <div className="mb-7 lg:hidden">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7d3b1a] dark:text-primary">Tu espacio Llau Dì</p>
      </div>

      {mode !== "forgot" && (
        <div className="mb-8 grid grid-cols-2 rounded-xl bg-muted/70 p-1" role="group" aria-label="Elegir acceso o registro">
          <button type="button" onClick={() => changeMode("login")} className={cn("rounded-lg px-4 py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", mode === "login" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")} aria-pressed={mode === "login"}>
            Iniciar sesión
          </button>
          <button type="button" onClick={() => changeMode("register")} className={cn("rounded-lg px-4 py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", mode === "register" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")} aria-pressed={mode === "register"}>
            Crear cuenta
          </button>
        </div>
      )}

      {mode === "forgot" && (
        <button type="button" onClick={() => changeMode("login")} className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver al inicio de sesión
        </button>
      )}

<h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>

  {mode !== "forgot" && (
    <div className="mt-6">
      <button
        type="button"
        onClick={async () => {
          setFormError("");
          setPending(true);
          try {
            const result = await signInWithGoogle();
            if (result.error) {
              setFormError(result.error);
              setPending(false);
            }
          } catch {
            setFormError("No pudimos iniciar con Google. Intenta nuevamente.");
            setPending(false);
          }
        }}
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-border/70 bg-background text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        <svg className="size-5" aria-hidden="true" viewBox="0 0 48 48">
          <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.769 33.64 29.203 37 24 37c-7.18 0-13-5.82-13-13s5.82-13 13-13c3.318 0 6.276 1.133 8.619 3.008l5.655-5.655C34.758 5.017 29.683 3 24 3 12.406 3 3 12.406 3 24s9.406 21 21 21 21-9.406 21-21c0-1.361-.125-2.682-.389-3.917z" />
          <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.318 0 6.276 1.133 8.619 3.008l5.655-5.655C34.758 5.017 29.683 3 24 3 16.318 3 9.656 7.337 6.306 14.691z" />
          <path fill="#4CAF50" d="M24 45c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 45 24 45z" />
          <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.361-.125-2.682-.389-3.917z" />
        </svg>
        Continuar con Google
      </button>
      <div className="mt-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border/60" />
        {mode === "register" ? "o regístrate con tu correo" : "o ingresa con tu correo"}
        <span className="h-px flex-1 bg-border/60" />
      </div>
    </div>
  )}

      {successMessage ? (
        <div className="mt-7 rounded-2xl border border-primary/20 bg-primary/5 p-5" role="status">
          <CheckCircle2 className="size-7 text-primary" aria-hidden="true" />
          <p className="mt-3 text-sm leading-6 text-foreground">{successMessage}</p>
          <Button type="button" variant="outline" className="mt-5 w-full" onClick={() => changeMode("login")}>
            Volver a iniciar sesión
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          {mode === "register" && (
            <FormField id="fullName" label="Nombre completo" error={errors.fullName} icon={<UserRound className="size-4" aria-hidden="true" />}>
              <Input id="fullName" name="name" type="text" autoComplete="name" placeholder="Ej.: María Quispe" value={fullName} onChange={(event) => setFullName(event.target.value)} aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "fullName-error" : undefined} className="h-12 rounded-xl pl-11" disabled={pending} />
            </FormField>
          )}

          <FormField id="email" label="Correo electrónico" error={errors.email} icon={<Mail className="size-4" aria-hidden="true" />}>
            <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="tu@email.com" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} className="h-12 rounded-xl pl-11" disabled={pending} />
          </FormField>

          {mode !== "forgot" && (
            <FormField id="password" label="Contraseña" error={errors.password} icon={<LockKeyhole className="size-4" aria-hidden="true" />}>
              <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "register" ? "Mínimo 6 caracteres" : "Tu contraseña"} value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : undefined} className="h-12 rounded-xl pl-11 pr-11" disabled={pending} />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute bottom-2.5 right-2.5 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </button>
            </FormField>
          )}

          {mode === "register" && (
            <FormField id="confirmPassword" label="Confirmar contraseña" error={errors.confirmPassword} icon={<LockKeyhole className="size-4" aria-hidden="true" />}>
              <Input id="confirmPassword" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Repite tu contraseña" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined} className="h-12 rounded-xl pl-11" disabled={pending} />
            </FormField>
          )}

          {mode === "login" && (
            <div className="flex justify-end">
              <button type="button" onClick={() => changeMode("forgot")} className="rounded-md text-xs font-medium text-[#7d3b1a] hover:text-[#653016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-primary">
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          )}

          {formError && <p className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{formError}</p>}

          <Button type="submit" size="lg" className="h-12 w-full rounded-xl bg-[#8a421d] text-white hover:bg-[#743718]" disabled={pending}>
            {pending && <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />}
            {pending ? "Procesando…" : mode === "login" ? "Ingresar a mi cuenta" : mode === "register" ? "Crear mi cuenta" : "Enviar enlace"}
          </Button>

          {mode === "register" && (
            <p className="text-center text-xs leading-5 text-muted-foreground">
              Al crear una cuenta aceptas nuestros <Link href="/terminos" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">Términos</Link> y la <Link href="/privacidad" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">Política de Privacidad</Link>.
            </p>
          )}
        </form>
      )}
    </div>
  );
}

function FormField({ id, label, error, icon, children }: { id: string; label: string; error?: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute bottom-3.5 left-3.5 text-muted-foreground">{icon}</span>
        {children}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}
