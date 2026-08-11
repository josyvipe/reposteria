import Link from "next/link";
import { Heart } from "lucide-react";
import SocialLinks from "@/components/SocialLinks";

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="font-heading text-lg font-semibold text-foreground">Llau Dí</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Postres artesanales en vaso, hechos con los mejores ingredientes y mucho amor.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Delivery en Abancay y Tamburco por S/ 5.
            </p>
            <SocialLinks />
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">Enlaces</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/productos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Productos
                </Link>
              </li>
              <li>
                <Link href="/sobre-nosotros" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Sobre nosotros
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">Legal</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/terminos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Política de Cookies
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">Horario</h3>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              <li>Lun - Vie: 9:00 - 21:00</li>
              <li>Sáb: 10:00 - 22:00</li>
              <li>Dom: 11:00 - 20:00</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex items-center justify-center gap-1 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          Hecho con <Heart className="size-3 fill-current text-destructive" /> &mdash; Llau Dí &copy; {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}
