import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { T } from "@/components/app/T";
import { SegmentedControl } from "@/components/native";
import { readable } from "@/lib/layout";
import type { Lang } from "@/lib/medicine";
import { useStore } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";

export default function ProfileScreen() {
  const { state, t, setName, setLang } = useStore();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const initial = (state.name.trim()[0] ?? "").toUpperCase();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.group }}
      >
        <View className="items-center gap-item pt-stack">
          <View className="items-center justify-center rounded-full bg-primary/10" style={{ width: 88, height: 88 }}>
            <T weight="heavy" className="text-[34px] leading-[44px] text-primary">
              {initial || "?"}
            </T>
          </View>
        </View>
        <View className="gap-stack">
          <T weight="semibold" className="text-[13px] leading-[19px] text-muted-foreground">
            {t("displayName")}
          </T>
          <TextInput
            value={state.name}
            onChangeText={setName}
            placeholder={t("namePlaceholder")}
            placeholderTextColor={c.mutedForeground}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="done"
            accessibilityLabel={t("displayName")}
            className="min-h-[52px] rounded-control bg-card px-4 text-[17px] text-foreground"
            style={{ fontFamily: "PlusJakartaSans_500Medium", boxShadow: `0 0 0 1px ${c.border}` }}
          />
        </View>
        <View className="gap-stack">
          <T weight="semibold" className="text-[13px] leading-[19px] text-muted-foreground">
            {t("language")}
          </T>
          <SegmentedControl<Lang>
            options={[
              { label: "English", value: "en" },
              { label: "हिंदी", value: "hi" },
            ]}
            value={state.lang}
            onChange={setLang}
          />
        </View>
        <T className="text-[13px] leading-[19px] text-muted-foreground">{t("onThisPhone")}</T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
