"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ScannerZone } from "@/components/ScannerZone";
import { BentoResult } from "@/components/BentoResult";
import { useApp } from "@/components/Providers";
import type { MedicineAnalysis } from "@/lib/types";

export default function HomePage() {
  const { language, toast } = useApp();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<MedicineAnalysis | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const runAnalysis = async (payload: {
    query?: string;
    imageBase64?: string;
    imageMimeType?: string;
    demo?: boolean;
  }) => {
    setIsAnalyzing(true);
    setResult(null);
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

      if (!res.ok) {
        const errorBody = (await res.json()) as { error?: unknown };
        toast(
          typeof errorBody.error === "string"
            ? errorBody.error
            : language === "hi"
              ? "विश्लेषण नहीं हो सका। कृपया पुनः प्रयास करें।"
              : "Could not analyze medicine. Please try again.",
          "error"
        );
        return;
      }

      const data = (await res.json()) as MedicineAnalysis;
      setResult(data);

      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch {
      toast(
        language === "hi"
          ? "विश्लेषण नहीं हो सका। कृपया पुनः प्रयास करें।"
          : "Could not analyze medicine. Please try again.",
        "error"
      );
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
