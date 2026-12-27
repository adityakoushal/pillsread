import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Linking, Pressable, View } from "react-native";

import { PulseDot, type Tone, toneSoft, toneText } from "@/components/app/Status";
import { T } from "@/components/app/T";
import { SegmentedControl, Toggle, useNow } from "@/components/native";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { formatClock } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { filterPharmacies, openState, type Pharmacy, PHARMACIES, whatsappMessage } from "@/lib/medicine";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Radius = "1" | "3" | "5";

export default function StoresScreen() {
  const { state, t, markFound, unmarkFound } = useStore();
  const c = useThemeColors();
  const pad = useTabPadding();
  const toast = useToast();
  const now = useNow("minute");
  const [radius, setRadius] = useState<Radius>("3");
  const [openOnly, setOpenOnly] = useState(true);
  const medicine = state.current;
  const stores = filterPharmacies(PHARMACIES, Number(radius), openOnly, now);

  const open = (url: string) => Linking.openURL(url).catch(() => {});

  const renderStore = ({ item }: { item: Pharmacy }) => {
    const status = openState(item.hours, now);
    const tone: Tone = status === "open" ? "safe" : status === "closing" ? "warn" : "danger";
    const allDay = item.hours.open === item.hours.close;
    const hoursText = allDay ? t("open24") : status === "closed" ? t("opensAt", { t: formatClock(item.hours.open) }) : t("closesAt", { t: formatClock(item.hours.close) });
    const markedAt = medicine ? state.found[`${item.place_id}|${medicine.medicine_name}`] : undefined;
    const sampleHours = medicine ? item.stock[medicine.medicine_name] : undefined;
    const stockText = markedAt
      ? `${t("inStock")} • ${now.getTime() - markedAt < 3600_000 ? t("justNow") : t("hoursAgo", { n: Math.floor((now.getTime() - markedAt) / 3600_000) })}`
      : sampleHours !== undefined
        ? `${t("inStock")} • ${t("hoursAgo", { n: sampleHours })}`
        : t("noReport");
    const hasStock = !!markedAt || sampleHours !== undefined;
    return (
      <View className="rounded-card bg-card p-inset" style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}>
        <View className="flex-row items-start gap-item">
          <T script="en" weight="bold" className="flex-1">
            {item.store_name}
          </T>
          <T script="en" weight="semibold" className="text-[15px] leading-[24px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {item.distance_km.toFixed(1)} km
          </T>
        </View>
        <T script="en" className="text-[15px] leading-[22px] text-muted-foreground">
          {item.address}
        </T>
        <View className="mt-item flex-row flex-wrap items-center gap-stack">
          <View className={cn("flex-row items-center gap-stack rounded-full px-3 py-1.5", toneSoft[tone])}>
            <PulseDot tone={tone} live={status !== "closed"} />
            <T weight="bold" className={cn("text-[13px] leading-[18px]", toneText[tone])}>
              {t(status === "open" ? "openNow" : status === "closing" ? "closingSoon" : "closed")}
            </T>
          </View>
          <T className="text-[13px] leading-[18px] text-muted-foreground">{hoursText}</T>
        </View>
        {medicine ? (
          <View className="mt-stack flex-row items-center gap-stack">
            <SymbolView {...symbolProps(hasStock ? "checkmark.circle.fill" : "questionmark.circle")} size={18} tintColor={hasStock ? c.safe : c.mutedForeground} />
            <T weight={hasStock ? "semibold" : "regular"} className={cn("flex-1 text-[13px] leading-[18px]", hasStock ? "text-safe" : "text-muted-foreground")}>
              {stockText}
            </T>
          </View>
        ) : null}
        <View className="mt-item flex-row gap-stack">
          <Pressable
            accessibilityRole="link"
            onPress={() => open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${item.store_name}, ${item.address}, Bengaluru`)}`)}
            className="min-h-[48px] flex-1 items-center justify-center rounded-control bg-primary px-2 active:bg-primary/90"
          >
            <T weight="bold" className="text-[15px] leading-[22px] text-primary-foreground">
              {t("directions")}
            </T>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            disabled={!medicine}
            onPress={() => medicine && open(`https://wa.me/?text=${encodeURIComponent(whatsappMessage(medicine.medicine_name, medicine.active_salt))}`)}
            className="min-h-[48px] flex-1 items-center justify-center rounded-control bg-primary/10 px-2 active:bg-primary/20"
            style={{ opacity: medicine ? 1 : 0.4 }}
          >
            <T weight="bold" className="text-[15px] leading-[22px] text-primary">
              {t("whatsapp")}
            </T>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={!medicine}
            onPress={() => {
              if (!medicine) return;
              markFound(item.place_id, medicine.medicine_name);
              success();
              toast.show({
                message: t("markedFound", { name: medicine.medicine_name, store: item.store_name }),
                action: { label: t("undo"), onPress: () => unmarkFound(item.place_id, medicine.medicine_name) },
              });
            }}
            className="min-h-[48px] flex-1 items-center justify-center rounded-control bg-primary/10 px-2 active:bg-primary/20"
            style={{ opacity: medicine ? 1 : 0.4 }}
          >
            <T weight="bold" className="text-[15px] leading-[22px] text-primary">
              {t("foundHere")}
            </T>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={stores}
      keyExtractor={(item) => item.place_id}
      renderItem={renderStore}
      contentInsetAdjustmentBehavior="automatic"
      className="bg-background"
      contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: pad.top + space.stack, paddingBottom: pad.bottom + space.group, gap: space.item }}
      ListHeaderComponent={
        <View className="gap-item pb-stack">
          <T weight="heavy" className="text-[34px] leading-[44px]" style={{ letterSpacing: -0.6 }} accessibilityRole="header">
            {t("storesTitle")}
          </T>
          {medicine ? (
            <View className="flex-row flex-wrap items-center gap-stack">
              <T className="text-[15px] leading-[22px] text-muted-foreground">{t("lookingFor")}</T>
              <T script="en" weight="bold">
                {medicine.medicine_name}
              </T>
              <View className="rounded-full bg-primary/10 px-3 py-1">
                <T script="en" weight="bold" className="text-[13px] leading-[19px] text-primary">
                  {medicine.active_salt}
                </T>
              </View>
            </View>
          ) : (
            <T className="text-[15px] leading-[22px] text-muted-foreground">{t("anyMedicine")}</T>
          )}
          <SegmentedControl
            options={[
              { label: "1 km", value: "1" },
              { label: "3 km", value: "3" },
              { label: "5 km", value: "5" },
            ]}
            value={radius}
            onChange={setRadius}
          />
          <Toggle label={t("openOnly")} value={openOnly} onChange={setOpenOnly} />
          <T className="text-[13px] leading-[19px] text-muted-foreground">{t("exampleStores")}</T>
        </View>
      }
      ListEmptyComponent={
        <View className="items-center gap-item rounded-card bg-card p-margin">
          <T className="text-center text-[15px] leading-[22px] text-muted-foreground">{t("noStores")}</T>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setRadius("5");
              setOpenOnly(false);
            }}
            className="min-h-[48px] items-center justify-center rounded-control bg-primary/10 px-5 active:bg-primary/20"
          >
            <T weight="bold" className="text-primary">
              {t("widen")}
            </T>
          </Pressable>
        </View>
      }
    />
  );
}
