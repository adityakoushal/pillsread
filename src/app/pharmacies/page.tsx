"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  MapPin,
  Navigation,
  MessageCircle,
  CheckCircle2,
  ArrowLeft,
  Clock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/Providers";
import { UI_COPY } from "@/lib/i18n";
import type { PharmacyResult } from "@/lib/types";
import { cn } from "@/lib/utils";

function PharmaciesContent() {
  const params = useSearchParams();
  const medicine = params.get("medicine") || "Dolo 650";
  const salt = params.get("salt") || "Paracetamol (650mg)";

  const { language, authToken, toast } = useApp();
  const copy = UI_COPY[language].pharmacies;

  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [openOnly, setOpenOnly] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [source, setSource] = useState<"google-places" | "fallback">("fallback");
  const [pharmacies, setPharmacies] = useState<PharmacyResult[]>([]);
  const [markedIds, setMarkedIds] = useState<Record<string, boolean>>({});
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          setCoords({ lat: 26.2183, lng: 78.1828 });
        },
        { timeout: 4000 }
      );
    } else {
      setCoords({ lat: 26.2183, lng: 78.1828 });
    }
  }, []);

  const fetchPharmacies = useCallback(async () => {
    if (!coords) return;
    setLoading(true);
    try {
      const url = `/api/nearby-pharmacies?lat=${coords.lat}&lng=${coords.lng}&radius=${radiusKm}&openOnly=${openOnly}&salt=${encodeURIComponent(salt)}`;
      const res = await fetch(url);
      const data = (await res.json()) as {
        source: "google-places" | "fallback";
        pharmacies: PharmacyResult[];
      };
      setSource(data.source);
      setPharmacies(data.pharmacies || []);
    } catch {
      toast("Could not load pharmacies right now.", "error");
    } finally {
      setLoading(false);
    }
  }, [coords, openOnly, radiusKm, salt, toast]);

  useEffect(() => {
    fetchPharmacies();
  }, [fetchPharmacies]);

  const handleMarkFound = async (store: PharmacyResult) => {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (authToken && authToken !== "demo-token") {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch("/api/pharmacy-stock", {
        method: "POST",
        headers,
        body: JSON.stringify({
          place_id: store.place_id,
          store_name: store.store_name,
          medicine_name: medicine,
          active_salt: salt,
          in_stock: true,
          verified_by_role: "community",
        }),
      });
      if (!res.ok) throw new Error("Failed");

      setMarkedIds((prev) => ({ ...prev, [store.place_id]: true }));
      setPharmacies((prev) =>
        prev.map((p) =>
          p.place_id === store.place_id
            ? {
                ...p,
                stock_signal: {
                  in_stock: true,
                  verified_by_role: "community",
                  updated_at: new Date().toISOString(),
                  label: `${copy.verifiedCommunity} • just now`,
                },
              }
            : p
        )
      );
      toast(
        language === "hi"
          ? `${store.store_name} पर उपलब्धता दर्ज की गई!`
          : `Marked ${medicine} in stock at ${store.store_name}!`,
        "success"
      );
    } catch {
      toast("Could not save stock update.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{copy.backToScanner}</span>
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              {medicine}
            </span>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
              {salt}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {copy.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{copy.subtitle}</p>
        </div>

        {/* Controls: Distance Chips + Open Now Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {[1, 3, 5].map((km) => (
            <button
              key={km}
              type="button"
              onClick={() => setRadiusKm(km)}
              className={cn(
                "h-10 rounded-full px-4 text-xs font-bold transition",
                radiusKm === km
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {km} km
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOpenOnly((v) => !v)}
            className={cn(
              "flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-bold transition",
              openOnly
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            )}
          >
            <span className="relative flex h-2 w-2">
              {openOnly && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              )}
              <span
                className={cn(
                  "relative inline-flex h-2 w-2 rounded-full",
                  openOnly ? "bg-emerald-500" : "bg-slate-400"
                )}
              />
            </span>
            {copy.openOnly}
          </button>
        </div>
      </div>

      {source === "fallback" && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-[#FFFBEB] px-4 py-2.5 text-xs font-medium text-amber-800">
          {copy.usingFallback}
        </div>
      )}

      {/* Loading Skeleton Shimmer */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-52 rounded-3xl border border-slate-200 bg-white p-6"
            >
              <div className="skeleton-shimmer mb-3 h-5 w-2/3 rounded-lg" />
              <div className="skeleton-shimmer mb-6 h-4 w-4/5 rounded-lg" />
              <div className="skeleton-shimmer h-11 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : pharmacies.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <MapPin className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">{copy.noResults}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pharmacies.map((store, idx) => {
            const whatsappMsg = encodeURIComponent(
              `Hi, is ${medicine} (${salt}) available right now?`
            );
            const whatsappUrl = store.phone
              ? `https://wa.me/${store.phone}?text=${whatsappMsg}`
              : `https://wa.me/?text=${whatsappMsg}`;
            const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`;
            const isMarked = Boolean(markedIds[store.place_id]);

            return (
              <motion.article
                key={store.place_id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {/* Pulse Status Badge */}
                    {store.is_open ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide",
                          store.closing_soon
                            ? "bg-[#FFFBEB] text-amber-800"
                            : "bg-[#ECFDF5] text-emerald-800"
                        )}
                      >
                        <span className="relative flex h-2 w-2">
                          <span
                            className={cn(
                              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                              store.closing_soon ? "bg-amber-500" : "bg-emerald-500"
                            )}
                          />
                          <span
                            className={cn(
                              "relative inline-flex h-2 w-2 rounded-full",
                              store.closing_soon ? "bg-amber-500" : "bg-emerald-500"
                            )}
                          />
                        </span>
                        {store.closing_soon ? copy.closingSoon : copy.openNow}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-3 py-1 text-[11px] font-extrabold tracking-wide text-red-700">
                        <span className="h-2 w-2 rounded-full bg-red-600" />
                        {copy.closed}
                      </span>
                    )}

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                      {store.distance_km.toFixed(1)} km
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                    {store.store_name}
                  </h2>
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span>{store.address}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{store.hours_label}</span>
                  </p>

                  {store.stock_signal && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <span>{store.stock_signal.label}</span>
                    </div>
                  )}
                </div>

                {/* 3 Quick Action Buttons */}
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white transition hover:bg-slate-800"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>{copy.directions}</span>
                  </a>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{copy.whatsappCheck}</span>
                  </a>

                  <button
                    type="button"
                    disabled={isMarked}
                    onClick={() => handleMarkFound(store)}
                    className={cn(
                      "flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition",
                      isMarked
                        ? "bg-teal-600 text-white"
                        : "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isMarked ? copy.marked : copy.markFound}</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PharmaciesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">
          Loading nearby pharmacies...
        </div>
      }
    >
      <PharmaciesContent />
    </Suspense>
  );
}
