import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CabinetMedicine } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type ExpiryStatus = "safe" | "expiring" | "expired" | "unknown";

export interface ExpiryInfo {
  status: ExpiryStatus;
  daysRemaining: number | null;
  formattedDate: string;
}

export function getExpiryInfo(expiryDate: string | null): ExpiryInfo {
  if (!expiryDate) {
    return {
      status: "unknown",
      daysRemaining: null,
      formattedDate: "Not printed",
    };
  }

  const parsed = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return {
      status: "unknown",
      daysRemaining: null,
      formattedDate: expiryDate,
    };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = parsed.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const formattedDate = parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (daysRemaining < 0) {
    return { status: "expired", daysRemaining, formattedDate };
  }
  if (daysRemaining <= 60) {
    return { status: "expiring", daysRemaining, formattedDate };
  }
  return { status: "safe", daysRemaining, formattedDate };
}

/**
 * Normalize an active salt string so "Paracetamol (500mg)" and "Paracetamol 650 mg"
 * reliably match as duplicate active salts.
 */
export function normalizeSaltTokens(salt: string): string[] {
  return salt
    .toLowerCase()
    .replace(/\b\d+(\.\d+)?\s*(mg|mcg|ml|g|iu|%)\b/gi, "")
    .replace(/[()[\]]/g, " ")
    .split(/[,/+&]|and/g)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
}

export function findDuplicateSalts(
  activeSalt: string,
  cabinet: CabinetMedicine[]
): { match: CabinetMedicine; sharedSalt: string }[] {
  const incomingTokens = normalizeSaltTokens(activeSalt);
  if (incomingTokens.length === 0) return [];

  const matches: { match: CabinetMedicine; sharedSalt: string }[] = [];

  for (const item of cabinet) {
    const existingTokens = normalizeSaltTokens(item.active_salt);
    const shared = incomingTokens.find((t) =>
      existingTokens.some((e) => e.includes(t) || t.includes(e))
    );
    if (shared) {
      matches.push({
        match: item,
        sharedSalt: shared.charAt(0).toUpperCase() + shared.slice(1),
      });
    }
  }

  return matches;
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const diffMin = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.round(diffHr / 24);
  return `${diffDays}d ago`;
}
