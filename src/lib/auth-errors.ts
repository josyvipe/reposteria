export function getAuthErrorMessage(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "El correo o la contraseña no son correctos.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Confirma tu correo antes de iniciar sesión.";
  }
  if (normalized.includes("user already registered") || normalized.includes("already been registered")) {
    return "Ya existe una cuenta asociada a este correo.";
  }
  if (normalized.includes("password") && normalized.includes("characters")) {
    return "La contraseña no cumple los requisitos de seguridad.";
  }
  if (normalized.includes("signup is disabled")) {
    return "El registro de nuevas cuentas no está disponible por el momento.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Se realizaron demasiados intentos. Espera unos minutos y vuelve a probar.";
  }
  if (normalized.includes("failed to fetch") || normalized.includes("network")) {
    return "No pudimos conectarnos. Revisa tu conexión e inténtalo nuevamente.";
  }

  return "No pudimos completar la solicitud. Inténtalo nuevamente.";
}
