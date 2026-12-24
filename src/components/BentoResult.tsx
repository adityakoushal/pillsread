"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FolderPlus,
  MapPin,
  ShieldCheck,
  Sparkles,
  CalendarClock,
  HeartPulse,
  Info,
  RotateCcw,
} from "lucide-react";
import type { MedicineAnalysis } from "@/lib/types";
import { useApp } from "./Providers";
import { UI_COPY } from "@/lib/i18n";
import { cn, findDuplicateSalts, getExpiryInfo } from "@/lib/utils";

interface BentoResultProps {
  result: MedicineAnalysis;
  onReset: () => void;
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function BentoResult({ result, onReset }: BentoResultProps) {
  const { language, cabinet, addToCabinet } = useApp();
  const copy = UI_COPY[language].result;
  const [saving, setSaving] = useState(false);

  const duplicates = useMemo(
    () => findDuplicateSalts(result.active_salt, cabinet),
    [result.active_salt, cabinet]
  );

  const alreadySaved = useMemo(
    () =>
      cabinet.some(
        (c) =>
          c.medicine_name.toLowerCase() === result.medicine_name.toLowerCase()
      ),
    [cabinet, result.medicine_name]
  );

  const expiry = useMemo(
    () => getExpiryInfo(result.expiry_date),
    [result.expiry_date]
  );

  const purposeText =
    language === "hi" && result.purpose_plain_hi
      ? result.purpose_plain_hi
      : result.purpose_plain;
  const timingText =
    language === "hi" && result.dosage_timing_hi
      ? result.dosage_timing_hi
      : result.dosage_timing;
  const warningList =
    language === "hi" && result.warnings_hi
      ? result.warnings_hi
      : result.warnings;

  const handleSave = async () => {
    setSaving(true);
    await addToCabinet({
      medicine_name: result.medicine_name,
      active_salt: result.active_salt,
      purpose_plain: purposeText,
      dosage_timing: timingText,
      expiry_date: result.expiry_date,
      language,
    });
    setSaving(false);
  };

  const pharmaciesHref = `/pharmacies?medicine=${encodeURIComponent(
    result.medicine_name
  )}&salt=${encodeURIComponent(result.active_salt)}`;

  return (
    <motion.section
      initial="hidden"
      animate="visible"
      transition={{ staggerChildren: 0.07 }}
      className="mx-auto max-w-5xl px-4 pb-10 sm:px-6"
    >
      {/* Top Safety / Duplicate Salt Banner */}
      <motion.div variants={cardVariants} className="mb-4">
        {duplicates.length > 0 ? (
          <div className="relative overflow-hidden rounded-2xl border-2 border-red-300 bg-[#FEF2F2] p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-red-900 sm:text-lg">
                    {copy.duplicateTitle}: {duplicates[0].sharedSalt}
                  </h3>
                  <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                    High Risk
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-red-800">
                  {language === "hi"
                    ? `आपकी फ़ैमिली कैबिनेट में "${duplicates[0].match.medicine_name}" (${duplicates[0].match.active_salt}) पहले से मौजूद है।`
                    : `You already have ${duplicates[0].sharedSalt} in your Family Cabinet under "${duplicates[0].match.medicine_name}".`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-red-700">
                  {copy.duplicateBody}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-[#ECFDF5] px-4 py-3.5 text-sm font-semibold text-emerald-900">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{copy.safeBanner}</span>
          </div>
        )}
      </motion.div>

      {/* Bento Grid Dashboard */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Card 1: Medicine Name + Active Salt Hero Card */}
        <motion.div
          variants={cardVariants}
          className="md:col-span-8 flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                  <Sparkles className="h-3 w-3 text-teal-600" />
                  {copy.activeSalt}: {result.active_salt}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  {result.confidence} {copy.confidence}
                </span>
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {result.medicine_name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{copy.scanAnother}</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
                <HeartPulse className="h-4 w-4" />
                <span>{copy.whatItTreats}</span>
              </div>
              <motion.p
                key={`${language}-purpose`}
                initial={{ opacity: 0.4, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm leading-relaxed text-slate-700"
              >
                {purposeText}
              </motion.p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
                <Clock className="h-4 w-4" />
                <span>{copy.whenToTake}</span>
              </div>
              <motion.p
                key={`${language}-timing`}
                initial={{ opacity: 0.4, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm leading-relaxed text-slate-700"
              >
                {timingText}
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Dedicated Expiry Status Gauge */}
        <motion.div
          variants={cardVariants}
          className={cn(
            "md:col-span-4 flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
            expiry.status === "safe" &&
              "border-emerald-200 bg-[#ECFDF5]",
            expiry.status === "expiring" &&
              "border-amber-200 bg-[#FFFBEB]",
            expiry.status === "expired" &&
              "border-red-200 bg-[#FEF2F2]",
            expiry.status === "unknown" &&
              "border-slate-200 bg-white"
          )}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {copy.expiryStatus}
              </span>
              <CalendarClock
                className={cn(
                  "h-5 w-5",
                  expiry.status === "safe" && "text-emerald-600",
                  expiry.status === "expiring" && "text-amber-600",
                  expiry.status === "expired" && "text-red-600",
                  expiry.status === "unknown" && "text-slate-400"
                )}
              />
            </div>

            <div className="mt-4">
              <p
                className={cn(
                  "text-3xl font-extrabold tracking-tight",
                  expiry.status === "safe" && "text-emerald-800",
                  expiry.status === "expiring" && "text-amber-800",
                  expiry.status === "expired" && "text-red-800",
                  expiry.status === "unknown" && "text-slate-800"
                )}
              >
                {expiry.status === "safe" && copy.safe}
                {expiry.status === "expiring" && copy.expiringSoon}
                {expiry.status === "expired" && copy.expired}
                {expiry.status === "unknown" && copy.unknownExpiry}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {expiry.formattedDate}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-700",
                  expiry.status === "safe" && "w-[88%] bg-emerald-500",
                  expiry.status === "expiring" && "w-[40%] bg-amber-500",
                  expiry.status === "expired" && "w-full bg-red-600",
                  expiry.status === "unknown" && "w-[15%] bg-slate-300"
                )}
              />
            </div>
            {expiry.daysRemaining !== null && (
              <p className="mt-2 text-xs font-semibold text-slate-600">
                {expiry.daysRemaining >= 0
                  ? `${expiry.daysRemaining} ${copy.daysLeft}`
                  : `${Math.abs(expiry.daysRemaining)} ${copy.expiredAgo}`}
              </p>
            )}
          </div>
        </motion.div>

        {/* Card 3: Plain-Language Warnings + Disclaimer */}
        <motion.div
          variants={cardVariants}
          className="md:col-span-7 rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-md"
        >
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Info className="h-4 w-4 text-teal-600" />
            <span>{copy.safetyNotes}</span>
          </h3>
          <ul className="space-y-2">
            {warningList.map((note, idx) => (
              <li
                key={`${idx}-${note}`}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-slate-100 pt-3 text-xs italic text-slate-500">
            {copy.disclaimer}
          </p>
        </motion.div>

        {/* Card 4: Primary Action Buttons (min 48px high-contrast touch targets) */}
        <motion.div
          variants={cardVariants}
          className="md:col-span-5 flex flex-col justify-center gap-3 rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-md"
        >
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className={cn(
              "flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 text-sm font-bold transition active:scale-[0.98]",
              alreadySaved
                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                : "bg-slate-900 text-white shadow-md hover:bg-slate-800"
            )}
          >
            {alreadySaved ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <FolderPlus className="h-5 w-5" />
            )}
            <span>{alreadySaved ? copy.savedCabinet : copy.saveCabinet}</span>
          </button>

          <Link
            href={pharmaciesHref}
            className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-500 px-5 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition hover:brightness-105 active:scale-[0.98]"
          >
            <MapPin className="h-5 w-5" />
            <span>{copy.findStores}</span>
          </Link>
        </motion.div>
      </div>
    </motion.section>
  );
}
