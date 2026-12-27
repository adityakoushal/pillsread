import { useLocalSearchParams } from "expo-router";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { expiryCountdown, expiryTone, StatusPill } from "@/components/app/Status";
import { T } from "@/components/app/T";
import { useNow } from "@/components/native";
import { formatDate } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { expiryStatus, isShareActive } from "@/lib/medicine";
import { useStore } from "@/lib/store";
import { space } from "@/lib/theme";

/** The read-only list a doctor sees from a 24-hour link: name, salt, timing and expiry only. */
export default function DoctorViewScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const { state, t } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow("minute");
  const share = state.share && state.share.token === token && isShareActive(state.share.expiresAt, now.getTime()) ? state.share : null;

  if (!share) {
    return (
      <View className="flex-1 items-center justify-center gap-stack bg-background p-margin">
        <T weight="heavy" className="text-center text-[22px] leading-[30px]" accessibilityRole="header">
          {t("linkExpired")}
        </T>
        <T className="text-center text-[15px] leading-[22px] text-muted-foreground">{t("linkExpiredBody")}</T>
      </View>
    );
  }

  const minutesLeft = Math.max(1, Math.floor((share.expiresAt - now.getTime()) / 60_000));
  const name = state.name.trim();
  return (
    <FlatList
      data={state.cabinet}
      keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic"
      className="bg-background"
      contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.stack }}
      ListHeaderComponent={
        <View className="gap-stack pb-stack">
          <T weight="heavy" className="text-[28px] leading-[38px]" style={{ letterSpacing: -0.5 }} accessibilityRole="header">
            {name ? t("medicinesOf", { name }) : t("yourMedicines")}
          </T>
          <T className="text-[15px] leading-[22px] text-muted-foreground">
            {t("readOnly")} · {t("doctorExpires", { t: t("hours", { h: Math.floor(minutesLeft / 60), m: minutesLeft % 60 }) })}
          </T>
        </View>
      }
      renderItem={({ item }) => (
        <View className="gap-inline rounded-card bg-card p-inset" style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}>
          <T script="en" weight="bold">
            {item.medicine_name}
          </T>
          <T script="en" className="text-[15px] leading-[22px] text-muted-foreground">
            {item.active_salt}
          </T>
          <T className="text-[15px] leading-[22px]">{item.dosage_timing[state.lang]}</T>
          <View className="flex-row flex-wrap items-center gap-stack pt-inline">
            <StatusPill tone={expiryTone[expiryStatus(item.expiry_date, now)]} label={expiryCountdown(t, item.expiry_date, now)} />
            {item.expiry_date ? <T className="text-[13px] leading-[19px] text-muted-foreground">{formatDate(item.expiry_date, state.lang)}</T> : null}
          </View>
        </View>
      )}
      ListEmptyComponent={<T className="text-center text-[15px] leading-[22px] text-muted-foreground">{t("emptyCabinet")}</T>}
    />
  );
}
