"use client";

import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Upload,
  Search,
  Sparkles,
  ScanLine,
  ShieldAlert,
  MapPin,
  FileImage,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "./Providers";
import { UI_COPY } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ScannerZoneProps {
  isAnalyzing: boolean;
  scanStep: number;
  previewUrl: string | null;
  onAnalyzeImage: (file: File) => void;
  onAnalyzeQuery: (query: string) => void;
  onTrySample: () => void;
}

export function ScannerZone({
  isAnalyzing,
  scanStep,
  previewUrl,
  onAnalyzeImage,
  onAnalyzeQuery,
  onTrySample,
}: ScannerZoneProps) {
  const { language } = useApp();
  const copy = UI_COPY[language].hero;
  const steps = UI_COPY[language].scanSteps;

  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    onAnalyzeImage(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onAnalyzeQuery(query.trim());
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 pb-6 sm:px-6 sm:pt-12">
      {/* Hero Headline */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mx-auto mb-8 max-w-3xl text-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/90 px-4 py-1.5 text-xs font-semibold text-teal-800 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-teal-600" />
          <span>{copy.badge}</span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
          {copy.titleLine1}{" "}
          <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">
            {copy.titleLine2}
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {copy.subtitle}
        </p>
      </motion.div>

      {/* Deep Slate Glassmorphic Scanner Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="relative overflow-hidden rounded-[2rem] border border-slate-800/90 bg-[#0F172A] p-5 shadow-2xl shadow-slate-900/20 sm:p-8"
      >
        {/* Ambient Emerald Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[32rem] -translate-x-1/2 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-8 h-48 w-72 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10">
          {/* Hidden File & Camera Inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          {/* Drop Zone / Laser Scan Preview */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "relative flex min-h-[220px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-all sm:min-h-[250px]",
              dragging
                ? "border-emerald-400 bg-emerald-500/10"
                : "border-slate-700/90 bg-slate-900/60 hover:border-teal-500/60"
            )}
          >
            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <motion.div
                  key="scanning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative flex w-full max-w-md flex-col items-center py-2"
                >
                  {/* Image Preview Box with Animated Emerald Laser Beam */}
                  <div className="relative mb-5 h-36 w-full overflow-hidden rounded-xl border border-teal-500/40 bg-slate-950/80 shadow-inner">
                    {previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewUrl}
                        alt="Medicine strip preview"
                        className="h-full w-full object-cover opacity-70"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-teal-200/80">
                        <FileImage className="h-9 w-9" />
                        <span className="font-mono text-xs tracking-wider uppercase">
                          Dolo 650 • Paracetamol 650mg
                        </span>
                      </div>
                    )}

                    {/* Sweeping Emerald Laser Beam */}
                    <div className="laser-beam pointer-events-none absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_22px_6px_rgba(16,185,129,0.75)]" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-teal-500/10 via-transparent to-emerald-500/10" />
                  </div>

                  {/* Live Step Status Pills */}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {steps.map((label, idx) => {
                      const done = idx < scanStep;
                      const current = idx === scanStep;
                      return (
                        <div
                          key={label}
                          className={cn(
                            "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all",
                            current
                              ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.25)]"
                              : done
                                ? "border-teal-500/40 bg-teal-500/10 text-teal-300"
                                : "border-slate-700 bg-slate-800/50 text-slate-400"
                          )}
                        >
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          ) : current ? (
                            <span className="relative flex h-2 w-2">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                          ) : null}
                          <span>{label}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center"
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-500/30 bg-teal-500/15 text-emerald-400 shadow-lg shadow-teal-900/30">
                    <ScanLine className="h-7 w-7" />
                  </div>
                  <h2 className="text-lg font-bold text-white sm:text-xl">
                    {copy.dropTitle}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                    {copy.dropHint}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-500 px-6 text-sm font-bold text-white shadow-lg shadow-emerald-900/30 transition hover:brightness-110 active:scale-[0.98]"
                    >
                      <Upload className="h-4 w-4" />
                      <span>{copy.uploadBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex h-12 items-center gap-2 rounded-xl border border-slate-600/80 bg-slate-800/80 px-5 text-sm font-semibold text-slate-100 transition hover:border-teal-400/60 hover:bg-slate-800 active:scale-[0.98]"
                    >
                      <Camera className="h-4 w-4 text-emerald-400" />
                      <span>{copy.cameraBtn}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="h-12 w-full rounded-xl border border-slate-700/80 bg-slate-900/90 pl-12 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>
            <button
              type="submit"
              disabled={isAnalyzing || !query.trim()}
              className="flex h-12 shrink-0 items-center justify-center rounded-xl bg-white px-6 text-sm font-bold text-slate-900 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copy.searchBtn}
            </button>
          </form>

          {/* 1-Click Sample Demo Trigger */}
          <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-slate-800/90 pt-4 sm:flex-row">
            <p className="text-xs text-slate-400">{copy.sampleHint}</p>
            <button
              type="button"
              onClick={onTrySample}
              disabled={isAnalyzing}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{copy.sampleBtn}</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* 3-Step Trust Strip */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { icon: ScanLine, label: copy.trust1, desc: "Bedrock Vision JSON" },
          { icon: ShieldAlert, label: copy.trust2, desc: "Family Cabinet RLS" },
          { icon: MapPin, label: copy.trust3, desc: "Verified Stock Signals" },
        ].map(({ icon: Icon, label, desc }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-md"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">{label}</p>
              <p className="text-[11px] font-medium text-slate-500">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
