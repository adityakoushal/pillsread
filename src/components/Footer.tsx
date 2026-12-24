"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/70 bg-white/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left">
        <div className="flex items-center gap-2 font-medium text-slate-600">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <span>
            Built on <strong className="text-slate-800">AWS Amplify Gen 3</strong>{" "}
            Basic Plan ($0/mo) • PostgreSQL 17 RLS • Amazon Bedrock
          </span>
        </div>
        <p className="text-slate-400">
          Informational aid only — always follow your doctor&apos;s prescription.
        </p>
      </div>
    </footer>
  );
}
