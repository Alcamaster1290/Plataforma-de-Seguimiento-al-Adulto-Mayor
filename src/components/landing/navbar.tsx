"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/ui/primitives";
import { cn } from "@/lib/utils/cn";
import { CloseIcon, MenuIcon, PhoneIcon } from "./icons";
import { DEMO_IS_EXTERNAL, DEMO_URL, LANDING_CONTACT, NAV_ITEMS } from "./landing-data";

export function LandingNavbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-white/82 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span
            aria-hidden="true"
            className="inline-flex size-9 items-center justify-center rounded-xl bg-primary text-white"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </span>
          <span className="hidden font-display text-base leading-tight md:block">
            Plataforma Peruana
            <span className="block text-xs font-medium text-muted">
              Seguimiento al Adulto Mayor
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted transition hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={`tel:${LANDING_CONTACT.phoneTel}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-primary-strong"
          >
            <PhoneIcon className="size-4" />
            {LANDING_CONTACT.phoneDisplay}
          </a>
          {DEMO_IS_EXTERNAL ? (
            <a
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonStyles({ tone: "primary", size: "sm" }), "min-h-10 px-4")}
            >
              Prueba el demo
            </a>
          ) : (
            <Link
              href={DEMO_URL}
              className={cn(buttonStyles({ tone: "primary", size: "sm" }), "min-h-10 px-4")}
            >
              Prueba el demo
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-white text-ink transition hover:border-primary/60 lg:hidden"
        >
          {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border/70 bg-white/96 px-4 pb-6 pt-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-ink transition hover:bg-primary-soft"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-3">
            <a
              href={`tel:${LANDING_CONTACT.phoneTel}`}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-3 text-sm font-semibold text-ink"
            >
              <PhoneIcon className="size-4 text-primary" />
              {LANDING_CONTACT.phoneDisplay}
            </a>
            {DEMO_IS_EXTERNAL ? (
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className={cn(buttonStyles({ tone: "primary", fullWidth: true }))}
              >
                Prueba el demo
              </a>
            ) : (
              <Link
                href={DEMO_URL}
                onClick={() => setOpen(false)}
                className={cn(buttonStyles({ tone: "primary", fullWidth: true }))}
              >
                Prueba el demo
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
