import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { formatDate } from "@/lib/i18n";
import { expiryStatus, findSaltOverlaps, type MedicineResult } from "@/lib/medicine";
import { useReduceMotion } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { expiryCountdown, expiryLabel, expiryTone, toneSoft, toneText } from "./Status";
import { T } from "./T";

type Props = { result: MedicineResult; fromPhoto: boolean; onSave: () => void; onFindStores: () => void; onScanAnother: () => void };

/** The read medicine as a bento: warning first, then name and salt, what it treats, when to take it, and expiry. */
export function ResultView({ result, fromPhoto, onSave, onFindStores, onScanAnother }: Props) {
  const { state, t } = useStore();
  const c = useThemeColors();
  const reduceMotion = useReduceMotion();
  const now = new Date();
  const lang = state.lang;
  const overlaps = findSaltOverlaps(result, state.cabinet);
  const saved = state.cabinet.some((m) => m.medicine_name === result.medicine_name);
  const status = expiryStatus(result.expiry_date, now);
  const tone = expiryTone[status];
  const enter = (i: number) => (reduceMotion ? undefined : FadeInDown.delay(i * 70).duration(380));
  const confidence = t(result.confidence === "high" ? "confidenceHigh" : result.confidence === "medium" ? "confidenceMedium" : "confidenceLow");

  return (
    <View className="gap-item">
      {overlaps.map((overlap) => (
        <Animated.View key={overlap.medicine.id} entering={enter(0)}>
          <View className="flex-row gap-item rounded-card bg-danger-soft p-inset" accessibilityRole="alert">
          <SymbolView {...symbolProps("exclamationmark.triangle.fill")} size={24} tintColor={c.danger} />
          <View className="flex-1 gap-inline">
            <T weight="bold" className="text-danger">
              {t("duplicateTitle")}
            </T>
            <T className="text-[15px] leading-[22px] text-danger">{t("duplicateBody", { salt: overlap.salt, name: overlap.medicine.medicine_name })}</T>
          </View>
          </View>
        </Animated.View>
      ))}

      <Animated.View entering={enter(1)}>
        <View className="gap-stack pt-stack">
        <T script="en" weight="heavy" className="text-[34px] leading-[41px]" style={{ letterSpacing: -0.6 }} accessibilityRole="header">
          {result.medicine_name}
        </T>
        <View className="flex-row flex-wrap gap-stack">
          <View className="rounded-full bg-primary/10 px-3 py-1.5">
            <T script="en" weight="bold" className="text-[15px] leading-[22px] text-primary">
              {result.active_salt}
            </T>
          </View>
          <View className="rounded-full bg-muted px-3 py-1.5">
            <T weight="medium" className="text-[15px] leading-[22px] text-muted-foreground">
              {confidence}
            </T>
          </View>
        </View>
        {fromPhoto ? <T className="text-[13px] leading-[19px] text-muted-foreground">{t("photoExample")}</T> : null}
        </View>
      </Animated.View>

      {/* Classes sit on the inner View: an Animated.View given both className and style drops the classes in Quick view. */}
      <Animated.View entering={enter(2)}>
        <View className="rounded-card bg-card p-inset" style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}>
          <T weight="semibold" className="text-[13px] leading-[19px] text-muted-foreground">
            {t("treats")}
          </T>
          <T className="mt-inline">{result.purpose_plain[lang]}</T>
        </View>
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <View className="flex-row gap-item">
        <View className="flex-1 rounded-card bg-card p-inset" style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}>
          <T weight="semibold" className="text-[13px] leading-[19px] text-muted-foreground">
            {t("whenToTake")}
          </T>
          <T className="mt-inline text-[15px] leading-[22px]">{result.dosage_timing[lang]}</T>
        </View>
        <View className={cn("flex-1 rounded-card p-inset", toneSoft[tone])}>
          <T weight="semibold" className={cn("text-[13px] leading-[19px]", toneText[tone])}>
            {t("expiry")} · {expiryLabel(t, result.expiry_date, now)}
          </T>
          <T weight="heavy" className={cn("mt-inline text-[22px] leading-[30px]", toneText[tone])}>
            {expiryCountdown(t, result.expiry_date, now)}
          </T>
          {result.expiry_date ? (
            <T className={cn("text-[13px] leading-[19px]", toneText[tone])}>
              {t(status === "expired" ? "expiredOn" : "goodUntil", { d: formatDate(result.expiry_date, lang) })}
            </T>
          ) : null}
        </View>
        </View>
      </Animated.View>

      {result.warnings.length ? (
        <Animated.View entering={enter(4)}>
          <View className="rounded-card bg-card p-inset" style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}>
            <T weight="semibold" className="text-[13px] leading-[19px] text-muted-foreground">
              {t("safetyNotes")}
            </T>
            {result.warnings.map((warning) => (
              <View key={warning.en} className="mt-stack flex-row gap-stack">
                <View className="mt-[9px] rounded-full bg-warn" style={{ width: 6, height: 6 }} />
                <T className="flex-1 text-[15px] leading-[22px]">{warning[lang]}</T>
              </View>
            ))}
          </View>
        </Animated.View>
      ) : null}

      <T className="px-inline text-[13px] leading-[19px] text-muted-foreground">{t("disclaimer")}</T>

      <View className="gap-stack pt-stack">
        {saved ? (
          <View className="min-h-[52px] flex-row items-center justify-center gap-stack rounded-control bg-safe-soft px-4">
            <SymbolView {...symbolProps("checkmark.circle.fill")} size={20} tintColor={c.safe} />
            <T weight="bold" className="text-safe">
              {t("saved")}
            </T>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={onSave} className="min-h-[52px] items-center justify-center rounded-control bg-primary px-4 active:bg-primary/90">
            <T weight="bold" className="text-primary-foreground">
              {t("save")}
            </T>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={onFindStores} className="min-h-[52px] items-center justify-center rounded-control bg-primary/10 px-4 active:bg-primary/20">
          <T weight="bold" className="text-primary">
            {t("findStores")}
          </T>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onScanAnother} className="min-h-[48px] items-center justify-center rounded-control px-4 active:bg-secondary">
          <T weight="semibold" className="text-muted-foreground">
            {t("scanAnother")}
          </T>
        </Pressable>
      </View>
    </View>
  );
}

