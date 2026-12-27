import { useEffect } from "react";
import { View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import type { Key } from "@/lib/i18n";
import { daysUntil, type ExpiryStatus, expiryStatus } from "@/lib/medicine";
import { useReduceMotion } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { T } from "./T";

export type Tone = "safe" | "warn" | "danger" | "muted";

export const toneSoft: Record<Tone, string> = { safe: "bg-safe-soft", warn: "bg-warn-soft", danger: "bg-danger-soft", muted: "bg-muted" };
export const toneText: Record<Tone, string> = { safe: "text-safe", warn: "text-warn", danger: "text-danger", muted: "text-muted-foreground" };
const toneDot: Record<Tone, string> = { safe: "bg-safe", warn: "bg-warn", danger: "bg-danger", muted: "bg-muted-foreground" };

export const expiryTone: Record<ExpiryStatus, Tone> = { safe: "safe", soon: "warn", expired: "danger", unknown: "muted" };

type Translate = (key: Key, vars?: Record<string, string | number>) => string;

/** The short countdown shown on an expiry badge: "410 days left", "12 days ago". */
export function expiryCountdown(t: Translate, ymd: string | null, now: Date): string {
  if (!ymd) return t("unknownExpiry");
  const days = daysUntil(ymd, now);
  if (days === 0) return t("expiresToday");
  if (days > 0) return days === 1 ? t("dayLeft") : t("daysLeft", { n: days });
  return days === -1 ? t("dayAgo") : t("daysAgo", { n: -days });
}

export function expiryLabel(t: Translate, ymd: string | null, now: Date): string {
  const status = expiryStatus(ymd, now);
  return status === "unknown" ? t("unknownExpiry") : t(status);
}

/** A dot with a ring that pulses outward: the live sign on an open store. */
export function PulseDot({ tone, live }: { tone: Tone; live?: boolean }) {
  const reduceMotion = useReduceMotion();
  const c = useThemeColors();
  const color = tone === "safe" ? c.safe : tone === "warn" ? c.warn : tone === "danger" ? c.danger : c.mutedForeground;
  const p = useSharedValue(0);
  useEffect(() => {
    if (!live || reduceMotion) return;
    p.value = 0;
    p.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.cubic) }), -1, false);
    return () => cancelAnimation(p);
  }, [live, reduceMotion, p]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - p.value), transform: [{ scale: 1 + p.value * 1.6 }] }));
  return (
    <View style={{ width: 10, height: 10 }} className="items-center justify-center">
      {live && !reduceMotion ? (
        <Animated.View style={[{ position: "absolute", top: 0, left: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: color }, ring]} />
      ) : null}
      <View className={cn("rounded-full", toneDot[tone])} style={{ width: 8, height: 8 }} />
    </View>
  );
}

/** A soft status pill: a dot and a word, in one of the three safety colours. */
export function StatusPill({ tone, label, live, dot = true }: { tone: Tone; label: string; live?: boolean; dot?: boolean }) {
  return (
    <View className={cn("flex-row items-center gap-stack self-start rounded-full px-3 py-1.5", toneSoft[tone])}>
      {dot ? <PulseDot tone={tone} live={live} /> : null}
      <T weight="bold" className={cn("text-[13px] leading-[18px]", toneText[tone])}>
        {label}
      </T>
    </View>
  );
}
