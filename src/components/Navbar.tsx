"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Pill, FolderHeart, MapPin, LogIn, LogOut } from "lucide-react";
import { useApp } from "./Providers";
import { UI_COPY } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, cabinet, user, openAuthModal, signOut } = useApp();
  const copy = UI_COPY[language].nav;

  const navLinks = [
    { href: "/", label: copy.scanner, icon: Pill },
    { href: "/pharmacies", label: copy.pharmacies, icon: MapPin },
    {
      href: "/cabinet",
      label: copy.cabinet,
      icon: FolderHeart,
      badge: cabinet.length,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-sm shadow-teal-600/25 transition group-hover:scale-105">
            <Pill className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Pills<span className="text-teal-600">Read</span>
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-slate-400 sm:block">
              #social-good
            </span>
          </div>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ href, label, icon: Icon, badge }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
                  active
                    ? "bg-teal-50 text-teal-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                {typeof badge === "number" && badge > 0 && (
                  <span className="rounded-full bg-teal-600 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: EN / हिंदी Sliding Pill + Auth */}
        <div className="flex items-center gap-2.5">
          <div
            role="group"
            aria-label="Language switch"
            className="relative flex items-center rounded-full border border-slate-200 bg-slate-100/90 p-1"
          >
            {(["en", "hi"] as const).map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={cn(
                    "relative z-10 min-w-[46px] rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
                    active ? "text-white" : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 shadow-sm"
                    />
                  )}
                  {lang === "en" ? "EN" : "हिंदी"}
                </button>
              );
            })}
          </div>

          {user ? (
            <button
              type="button"
              onClick={signOut}
              className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <span className="hidden max-w-[100px] truncate sm:inline">
                {user.name}
              </span>
              <LogOut className="h-3.5 w-3.5 text-slate-500" />
            </button>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              aria-label={copy.signIn}
              className="flex h-10 items-center gap-1.5 rounded-full bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{copy.signIn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Bottom-Row Sub-nav */}
      <div className="flex items-center justify-around border-t border-slate-100 bg-white/90 px-2 py-1.5 md:hidden">
        {navLinks.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                active ? "bg-teal-50 text-teal-800" : "text-slate-600"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {typeof badge === "number" && badge > 0 && (
                <span className="rounded-full bg-teal-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
