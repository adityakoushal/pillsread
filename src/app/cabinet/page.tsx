"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FolderHeart,
  Trash2,
  Share2,
  Copy,
  Check,
  ShieldCheck,
  CalendarClock,
  Sparkles,
  ExternalLink,
  Plus,
} from "lucide-react";
import { useApp } from "@/components/Providers";
import { UI_COPY } from "@/lib/i18n";
import { AMPLIFY_BACKEND_KEY, AMPLIFY_BACKEND_URL, isAmplifyConfigured } from "@/lib/amplify";
import { cn, getExpiryInfo } from "@/lib/utils";

export default function CabinetPage() {
  const { language, cabinet, removeFromCabinet, authToken, toast, isDemoMode } =
    useApp();
  const copy = UI_COPY[language].cabinet;

  const [sortBy, setSortBy] = useState<"expiry" | "recent">("expiry");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);

  const sortedCabinet = useMemo(() => {
    const list = [...cabinet];
    if (sortBy === "expiry") {
      return list.sort((a, b) => {
        if (!a.expiry_date) return 1;
        if (!b.expiry_date) return -1;
        return a.expiry_date.localeCompare(b.expiry_date);
      });
    }
    return list.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [cabinet, sortBy]);

  const handleGenerateDoctorLink = async () => {
    setGenerating(true);
    try {
      let token = `demo-${Math.random().toString(36).slice(2, 10)}`;
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();

      if (isAmplifyConfigured() && authToken && authToken !== "demo-token") {
        const res = await fetch(`${AMPLIFY_BACKEND_URL}/rest/emergency_shares`, {
          method: "POST",
          headers: {
            apikey: AMPLIFY_BACKEND_KEY,
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify({ expires_at: expiresAt }),
        });
        if (res.ok) {
          const rows = (await res.json()) as Array<{ share_token: string }>;
          if (rows[0]?.share_token) {
            token = rows[0].share_token;
          }
        }
      }

      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const url = `${origin}/emergency/${token}`;
      setShareUrl(url);
      toast(
        language === "hi"
          ? "24 घंटे का डॉक्टर लिंक तैयार हो गया!"
          : "24-hour Doctor Emergency Link generated!",
        "success"
      );
    } catch {
      toast("Could not generate share link.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast(
        language === "hi" ? "लिंक कॉपी हो गया!" : "Emergency link copied!",
        "success"
      );
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Copy failed — select the link manually.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
            <span>PostgreSQL 17 Row-Level Security</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {copy.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{copy.subtitle}</p>
        </div>

        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-500 px-5 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          <span>{copy.goScan}</span>
        </Link>
      </div>

      {isDemoMode && (
        <div className="mb-6 rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs font-medium text-teal-900">
          {copy.demoNotice}
        </div>
      )}

      {/* 24-Hour Doctor Emergency Share Card */}
      <div className="mb-8 overflow-hidden rounded-3xl border border-slate-800 bg-[#0F172A] p-6 text-white shadow-xl sm:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <Share2 className="h-3.5 w-3.5" />
              <span>24-Hour Emergency Share</span>
            </div>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              {copy.doctorTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">{copy.doctorBody}</p>
          </div>

          <button
            type="button"
            disabled={generating || cabinet.length === 0}
            onClick={handleGenerateDoctorLink}
            className="flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 px-6 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-900/30 transition hover:brightness-110 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{copy.generateLink}</span>
          </button>
        </div>

        {shareUrl && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 flex flex-col gap-2.5 rounded-2xl border border-slate-700 bg-slate-900/90 p-3.5 sm:flex-row sm:items-center"
          >
            <code className="flex-1 truncate text-xs text-emerald-300">
              {shareUrl}
            </code>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex h-10 items-center gap-1.5 rounded-lg bg-white px-4 text-xs font-bold text-slate-900 transition hover:bg-emerald-50"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? copy.copied : copy.copyLink}</span>
              </button>
              <Link
                href={shareUrl.replace(
                  typeof window !== "undefined" ? window.location.origin : "",
                  ""
                )}
                className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-600 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open</span>
              </Link>
            </div>
          </motion.div>
        )}
        <p className="mt-3 text-[11px] font-medium text-slate-400">
          {copy.expiresIn24}
        </p>
      </div>

      {/* Sort Bar */}
      {cabinet.length > 0 && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-bold text-slate-700">
            {cabinet.length} saved{" "}
            {cabinet.length === 1 ? "medicine" : "medicines"}
          </p>
          <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1">
            {(["expiry", "recent"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSortBy(mode)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                  sortBy === mode
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {mode === "expiry" ? copy.sortExpiry : copy.sortRecent}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cabinet Medicine List */}
      {sortedCabinet.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FolderHeart className="mx-auto mb-3 h-11 w-11 text-slate-300" />
          <h3 className="text-lg font-bold text-slate-800">{copy.emptyTitle}</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            {copy.emptyBody}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-teal-600 px-6 text-sm font-bold text-white hover:bg-teal-700"
          >
            {copy.goScan}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {sortedCabinet.map((med, idx) => {
            const expiry = getExpiryInfo(med.expiry_date);
            return (
              <motion.div
                key={med.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                        {med.active_salt}
                      </span>
                      <h3 className="mt-1.5 text-xl font-extrabold text-slate-900">
                        {med.medicine_name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCabinet(med.id)}
                      aria-label={`${copy.deleteBtn} ${med.medicine_name}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {med.purpose_plain}
                  </p>
                  {med.dosage_timing && (
                    <p className="mt-1.5 text-xs font-semibold text-slate-500">
                      Timing: {med.dosage_timing}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
                      expiry.status === "safe" &&
                        "bg-[#ECFDF5] text-emerald-800",
                      expiry.status === "expiring" &&
                        "bg-[#FFFBEB] text-amber-800",
                      expiry.status === "expired" &&
                        "bg-[#FEF2F2] text-red-700",
                      expiry.status === "unknown" &&
                        "bg-slate-100 text-slate-600"
                    )}
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span>{expiry.formattedDate}</span>
                    {expiry.daysRemaining !== null && (
                      <span className="opacity-80">
                        •{" "}
                        {expiry.daysRemaining >= 0
                          ? `${expiry.daysRemaining}d left`
                          : `Expired`}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/pharmacies?medicine=${encodeURIComponent(
                      med.medicine_name
                    )}&salt=${encodeURIComponent(med.active_salt)}`}
                    className="text-xs font-bold text-teal-700 hover:underline"
                  >
                    Find stock →
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
