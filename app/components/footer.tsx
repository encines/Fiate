"use client";

import Link from "next/link";
import Image from "next/image";
import { LEGAL_ROUTES, SUPPORT_EMAIL } from "@/lib/legal-routes";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-zinc-200/80 bg-zinc-50 pb-12 pt-20 transition-colors dark:border-white/[0.06] dark:bg-[#070707]">
      <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/app-icon.png"
                alt="Fiate"
                width={40}
                height={40}
                className="h-9 w-9 rounded-lg object-cover"
              />
              <span className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                Fiate
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-500">
              El cuidado de tu auto, elevado a experiencia.
            </p>
          </div>

          {[
            {
              title: "Producto",
              links: [
                { name: "Funciones", href: "/#features" },
                { name: "Servicios", href: "/servicios" },
                { name: "Crear cuenta", href: "/register" },
              ],
            },
            {
              title: "Soporte",
              links: [
                { name: "Ayuda", href: `mailto:${SUPPORT_EMAIL}` },
                {
                  name: "WhatsApp",
                  href: "https://wa.me/526671361586",
                },
              ],
            },
            {
              title: "Legal",
              links: [
                { name: "Privacidad", href: LEGAL_ROUTES.privacy },
                { name: "Términos", href: LEGAL_ROUTES.terms },
                { name: "Cookies", href: LEGAL_ROUTES.cookies },
                {
                  name: "Eliminar cuenta",
                  href: LEGAL_ROUTES.deleteAccount,
                },
              ],
            },
          ].map((column) => (
            <div key={column.title} className="space-y-4">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-400 dark:text-zinc-500">
                {column.title}
              </h4>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.name}>
                    {link.href.startsWith("http") ||
                    link.href.startsWith("mailto:") ? (
                      <a
                        href={link.href}
                        {...(link.href.startsWith("http")
                          ? {
                              target: "_blank",
                              rel: "noopener noreferrer",
                            }
                          : {})}
                        className="text-sm text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-zinc-200/80 pt-8 dark:border-white/[0.06] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-400 dark:text-zinc-600">
            © {currentYear} Fiate. Todos los derechos reservados.
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-600">
            Hecho para dueños de auto.
          </p>
        </div>
      </div>
    </footer>
  );
}
