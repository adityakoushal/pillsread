"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ScannerZone } from "@/components/ScannerZone";
import { BentoResult } from "@/components/BentoResult";
import { useApp } from "@/components/Providers";
import { UI_COPY } from "@/lib/i18n";
import type {
  MedicineLookupResponse,
  MedicineLookupSuccess,
} from "@/lib/types";

export default function HomePage() {
  const { language } = useApp();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<MedicineLookupSuccess | null>(null);
  const [analysisMessage, setAnalysisMessage] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const runAnalysis = async (payload: {
    query?: string;
    imageBase64?: string;
    imageMimeType?: string;
    demo?: boolean;
  }) => {
    setIsAnalyzing(true);
    setResult(null);
    setAnalysisMessage(null);
    setScanStep(0);

    const t1 = window.setTimeout(() => setScanStep(1), 650);
    const t2 = window.setTimeout(() => setScanStep(2), 1300);

    try {
      const [res] = await Promise.all([
        fetch("/api/analyze-medicine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, language }),
        }),
        new Promise((resolve) => window.setTimeout(resolve, 1850)),
      ]);

      const data = (await res.json()) as MedicineLookupResponse;
      if (!res.ok || data.isMedicine !== true) {
        const messages = UI_COPY[language].analysis;
        const errorCode = data.isMedicine === false ? data.code : undefined;
        const message =
          errorCode === "service_unavailable" ||
          errorCode === "analysis_error"
            ? messages.serviceUnavailable
            : payload.imageBase64
              ? messages.imageNotMedicine
              : messages.medicineNotFound;

        setAnalysisMessage(message);
        window.setTimeout(() => {
          resultRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 120);
        return;
      }

      setResult(data);

      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch {
      setAnalysisMessage(UI_COPY[language].analysis.serviceUnavailable);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } finally {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      setPreviewUrl(dataUrl);
      runAnalysis({ imageBase64: dataUrl, imageMimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeQuery = (query: string) => {
    setPreviewUrl(null);
    runAnalysis({ query });
  };

  const handleTrySample = () => {
    setPreviewUrl(null);
    runAnalysis({ query: "Dolo 650", demo: true });
  };

  return (
    <div>
      <ScannerZone
        isAnalyzing={isAnalyzing}
        scanStep={scanStep}
        previewUrl={previewUrl}
        onAnalyzeImage={handleAnalyzeImage}
        onAnalyzeQuery={handleAnalyzeQuery}
        onTrySample={handleTrySample}
      />

      <div ref={resultRef} className="scroll-mt-20">
        {analysisMessage && (
          <div
            role="alert"
            className="mx-auto mb-4 max-w-5xl rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900"
          >
            {analysisMessage}
          </div>
        )}
        <AnimatePresence>
          {result && !isAnalyzing && (
            <BentoResult
              result={result}
              onReset={() => {
                setResult(null);
                setPreviewUrl(null);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
