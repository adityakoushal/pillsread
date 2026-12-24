"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ShieldCheck, Printer, AlertCircle, CalendarClock, Pill } from "lucide-react";
import { useApp } from "@/components/Providers";
import { UI_COPY } from "@/lib/i18n";
import { getExpiryInfo, cn } from "@/lib/utils";

interface EmergencyMedicine {
  medicine_name: string;
  active_salt: string;
  dosage_timing: string | null;
  expiry_date: string | null;
}

export default function EmergencyDoctorView() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";
  const { language, cabinet } = useApp();
  const copy = UI_COPY[language].emergency;

  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);
  const [medicines, setMedicines] = useState<EmergencyMedicine[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/emergency/${encodeURIComponent(token)}`);
        if (!active) return;
        if (!res.ok) {
          setExpired(true);
          return;
        }
        const data = (await res.json()) as {
          expired: boolean;
          source?: string;
          medicines: EmergencyMedicine[];
        };
        if (data.expired) {
          setExpired(true);
        } else if (data.source === "demo" && cabinet.length > 0) {
          setMedicines(
            cabinet.map((m) => ({
              medicine_name: m.medicine_name,
              active_salt: m.active_salt,
              dosage_timing: m.dosage_timing,
              expiry_date: m.expiry_date,
            }))
          );
        } else {
          setMedicines(data.medicines || []);
        }
      } catch {
        setExpired(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    if (token) load();
    return () => {
      active = false;
    };
  }, [cabinet, token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="skeleton-shimmer mb-4 h-10 w-2/3 rounded-xl" />
        <div className="skeleton-shimmer h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (expired) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-red-200 bg-[#FEF2F2] p-8">
          <AlertCircle className="mx-auto mb-3 h-11 w-11 text-red-600" />
          <h1 className="text-2xl font-extrabold text-red-900">
            {copy.expiredTitle}
          </h1>
          <p className="mt-2 text-sm text-red-800">{copy.expiredBody}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              {copy.badge}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
              {copy.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{copy.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-800 transition hover:bg-slate-100 print:hidden"
          >
            <Printer className="h-4 w-4" />
            <span>{copy.printBtn}</span>
          </button>
        </div>

        <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
          {copy.medCount}: {medicines.length}
        </p>

        <div className="space-y-3">
          {medicines.map((med, idx) => {
            const expiry = getExpiryInfo(med.expiry_date);
            return (
              <div
                key={`${med.medicine_name}-${idx}`}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <Pill className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {med.medicine_name}
                    </h2>
                    <p className="text-sm font-semibold text-teal-800">
                      {copy.activeSalt}: {med.active_salt}
                    </p>
                    {med.dosage_timing && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        {copy.dosage}: {med.dosage_timing}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
                    expiry.status === "safe" && "bg-[#ECFDF5] text-emerald-800",
                    expiry.status === "expiring" && "bg-[#FFFBEB] text-amber-800",
                    expiry.status === "expired" && "bg-[#FEF2F2] text-red-700",
                    expiry.status === "unknown" && "bg-slate-200 text-slate-700"
                  )}
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>
                    {copy.expiry}: {expiry.formattedDate}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
