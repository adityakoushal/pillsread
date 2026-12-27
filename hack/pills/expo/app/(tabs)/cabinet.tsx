import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import { expiryCountdown, expiryTone, StatusPill } from "@/components/app/Status";
import { T } from "@/components/app/T";
import { SegmentedControl, useNow } from "@/components/native";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { type CabinetMedicine, daysUntil, expiryStatus, isShareActive } from "@/lib/medicine";
import { Clipboard } from "@/lib/optional";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { brandGradient, brandInk, innerRadius, radius, space, useThemeColors } from "@/lib/theme";

type Sort = "expiry" | "name" | "newest";

export default function CabinetScreen() {
  const { state, t, removeMedicine, restoreMedicine, clearExamples, createShare } = useStore();
  const c = useThemeColors();
  const pad = useTabPadding();
  const toast = useToast();
  const now = useNow("minute");
  const [sort, setSort] = useState<Sort>("expiry");

  const medicines = [...state.cabinet].sort((a, b) => {
    if (sort === "name") return a.medicine_name.localeCompare(b.medicine_name);
    if (sort === "newest") return b.created_at - a.created_at;
    const da = a.expiry_date ? daysUntil(a.expiry_date, now) : Number.MAX_SAFE_INTEGER;
    const db = b.expiry_date ? daysUntil(b.expiry_date, now) : Number.MAX_SAFE_INTEGER;
    return da - db;
  });
  const expired = state.cabinet.filter((m) => expiryStatus(m.expiry_date, now) === "expired").length;
  const soon = state.cabinet.filter((m) => expiryStatus(m.expiry_date, now) === "soon").length;
  const hasExamples = state.cabinet.some((m) => m.example);

  const share = state.share && isShareActive(state.share.expiresAt, now.getTime()) ? state.share : null;
  const link = share ? Linking.createURL(`/emergency/${share.token}`) : "";
  const minutesLeft = share ? Math.max(1, Math.floor((share.expiresAt - now.getTime()) / 60_000)) : 0;
  const remaining = t("hours", { h: Math.floor(minutesLeft / 60), m: minutesLeft % 60 });

  const copy = async (url: string) => {
    try {
      if (!Clipboard) throw new Error("no clipboard");
      await Clipboard.setStringAsync(url);
      toast.show({ message: t("doctorCopied"), symbol: "doc.on.doc" });
    } catch {
      toast.show({ message: t("doctorReady") });
    }
  };

  const create = () => {
    const made = createShare();
    success();
    copy(Linking.createURL(`/emergency/${made.token}`));
  };

  const remove = (medicine: CabinetMedicine) => {
    removeMedicine(medicine.id);
    toast.show({ message: t("removedToast", { name: medicine.medicine_name }), action: { label: t("undo"), onPress: () => restoreMedicine(medicine) } });
  };

  const inner = innerRadius(radius.card, space.inset);

  return (
    <FlatList
      data={medicines}
      keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic"
      className="bg-background"
      contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: pad.top + space.stack, paddingBottom: pad.bottom + space.group, gap: space.stack }}
      ListHeaderComponent={
        <View className="gap-item pb-stack">
          <T weight="heavy" className="text-[34px] leading-[44px]" style={{ letterSpacing: -0.6 }} accessibilityRole="header">
            {t("cabinetTitle")}
          </T>
          {state.cabinet.length ? (
            <View className="flex-row flex-wrap gap-stack">
              {expired ? <StatusPill tone="danger" label={t("nExpired", { n: expired })} /> : null}
              {soon ? <StatusPill tone="warn" label={t("nSoon", { n: soon })} /> : null}
              {!expired && !soon ? <StatusPill tone="safe" label={t("allGood")} /> : null}
            </View>
          ) : null}

          <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.card, padding: space.inset, gap: space.stack, boxShadow: "0 8px 22px rgba(13,148,136,0.28)" }}>
            <View className="flex-row items-center gap-stack">
              <SymbolView {...symbolProps("link")} size={20} tintColor={brandInk} />
              <T weight="heavy" className="flex-1" style={{ color: brandInk }}>
                {t("doctorTitle")}
              </T>
            </View>
            {share ? (
              <View className="gap-stack">
                <T script="en" weight="medium" selectable numberOfLines={2} className="text-[13px] leading-[19px]" style={{ color: brandInk }}>
                  {link}
                </T>
                <T weight="semibold" className="text-[15px] leading-[22px]" style={{ color: brandInk }}>
                  {t("doctorExpires", { t: remaining })}
                </T>
                <View className="flex-row gap-stack pt-inline">
                  <Pressable accessibilityRole="button" onPress={() => copy(link)} className="min-h-[48px] flex-1 items-center justify-center bg-bed px-2 active:opacity-80" style={{ borderRadius: inner }}>
                    <T weight="bold" className="text-[15px] leading-[22px] text-bed-foreground">
                      {t("doctorCopy")}
                    </T>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: "/emergency/[token]", params: { token: share.token } })}
                    className="min-h-[48px] flex-1 items-center justify-center bg-bed/15 px-2 active:bg-bed/25"
                    style={{ borderRadius: inner }}
                  >
                    <T weight="bold" className="text-[15px] leading-[22px]" style={{ color: brandInk }}>
                      {t("doctorOpen")}
                    </T>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View className="gap-item">
                <T className="text-[15px] leading-[22px]" style={{ color: brandInk }}>
                  {t("doctorBody")}
                </T>
                <Pressable accessibilityRole="button" onPress={create} className="min-h-[48px] items-center justify-center bg-bed px-4 active:opacity-80" style={{ borderRadius: inner }}>
                  <T weight="bold" className="text-bed-foreground">
                    {t("doctorCreate")}
                  </T>
                </Pressable>
              </View>
            )}
          </LinearGradient>

          {state.cabinet.length > 1 ? (
            <View className="pt-stack">
              <SegmentedControl
                options={[
                  { label: t("sortExpiry"), value: "expiry" },
                  { label: t("sortName"), value: "name" },
                  { label: t("sortNewest"), value: "newest" },
                ]}
                value={sort}
                onChange={setSort}
              />
            </View>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <View className="min-h-[72px] flex-row items-center gap-stack rounded-card bg-card py-stack pl-inset pr-inline" style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}>
          <View className="flex-1 gap-inline">
            <T script="en" weight="bold">
              {item.medicine_name}
            </T>
            <T script="en" className="text-[15px] leading-[22px] text-muted-foreground">
              {item.active_salt}
            </T>
            <StatusPill tone={expiryTone[expiryStatus(item.expiry_date, now)]} label={expiryCountdown(t, item.expiry_date, now)} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("remove", { name: item.medicine_name })}
            onPress={() => remove(item)}
            className="min-h-[48px] min-w-[48px] items-center justify-center rounded-full active:bg-secondary"
          >
            <SymbolView {...symbolProps("trash")} size={20} tintColor={c.mutedForeground} />
          </Pressable>
        </View>
      )}
      ListEmptyComponent={
        <View className="items-center gap-item rounded-card bg-card p-margin">
          <T className="text-center text-[15px] leading-[22px] text-muted-foreground">{t("emptyCabinet")}</T>
          <Pressable accessibilityRole="button" onPress={() => router.navigate("/")} className="min-h-[48px] items-center justify-center rounded-control bg-primary px-5 active:bg-primary/90">
            <T weight="bold" className="text-primary-foreground">
              {t("scanFirst")}
            </T>
          </Pressable>
        </View>
      }
      ListFooterComponent={
        hasExamples ? (
          <View className="flex-row items-center gap-stack pt-stack">
            <T className="flex-1 text-[13px] leading-[19px] text-muted-foreground">{t("examplesNote")}</T>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                clearExamples();
                toast.show({ message: t("examplesCleared") });
              }}
              className="min-h-[44px] justify-center rounded-control px-3 active:bg-secondary"
            >
              <T weight="bold" className="text-[15px] leading-[22px] text-primary">
                {t("clearExamples")}
              </T>
            </Pressable>
          </View>
        ) : undefined
      }
    />
  );
}
