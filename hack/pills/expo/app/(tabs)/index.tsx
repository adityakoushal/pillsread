import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, type ScrollViewInstance, TextInput, View } from "react-native";

import { ResultView } from "@/components/app/ResultView";
import { LangSwitch } from "@/components/app/LangSwitch";
import { ScannerBed } from "@/components/app/ScannerBed";
import { expiryCountdown, expiryTone, StatusPill } from "@/components/app/Status";
import { T } from "@/components/app/T";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { expiryStatus, lookupMedicine, type MedicineResult, sampleResult } from "@/lib/medicine";
import { ImagePicker } from "@/lib/optional";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { space, useThemeColors } from "@/lib/theme";

type Phase = "idle" | "scanning" | "result" | "notfound";

const STEP_MS = 800;
const suggestions = ["Dolo 650", "Azithral 500", "Combiflam", "Pan 40"];

export default function ScanScreen() {
  const { state, t, remember, saveMedicine, removeMedicine } = useStore();
  const c = useThemeColors();
  const pad = useTabPadding();
  const toast = useToast();
  const scroll = useRef<ScrollViewInstance>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const resultY = useRef(0);

  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [missed, setMissed] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [result, setResult] = useState<MedicineResult | null>(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (phase !== "result" && phase !== "notfound") return;
    const id = setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, resultY.current - space.item), animated: true }), 60);
    return () => clearTimeout(id);
  }, [phase, result]);

  const read = (resolve: () => MedicineResult | null, options: { photo?: string | null; typed?: string } = {}) => {
    Keyboard.dismiss();
    timers.current.forEach(clearTimeout);
    setPhoto(options.photo ?? null);
    setFromPhoto(!!options.photo);
    setStep(0);
    setPhase("scanning");
    scroll.current?.scrollTo({ y: 0, animated: true });
    timers.current = [
      setTimeout(() => setStep(1), STEP_MS),
      setTimeout(() => setStep(2), STEP_MS * 2),
      setTimeout(() => {
        const found = resolve();
        if (found) {
          setResult(found);
          remember(found);
          setPhase("result");
          setQuery("");
          success();
        } else {
          setMissed(options.typed ?? "");
          setPhase("notfound");
        }
      }, STEP_MS * 3),
    ];
  };

  const pick = async (camera: boolean) => {
    if (!ImagePicker) {
      toast.show({ message: t("cameraUnavailable") });
      return;
    }
    try {
      if (camera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          toast.show({ message: t("cameraDenied") });
          return;
        }
      }
      const picked = camera
        ? await ImagePicker.launchCameraAsync({ quality: 0.6 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6 });
      if (picked.canceled || !picked.assets[0]) return;
      read(() => sampleResult("Dolo 650", new Date(), "medium"), { photo: picked.assets[0].uri });
    } catch {
      toast.show({ message: t("cameraUnavailable") });
    }
  };

  const submit = () => {
    const typed = query.trim();
    if (!typed) return;
    read(() => lookupMedicine(typed, new Date()), { typed });
  };

  const save = () => {
    if (!result) return;
    const medicine = saveMedicine(result);
    success();
    toast.show({ message: t("savedToast", { name: result.medicine_name }), action: { label: t("undo"), onPress: () => removeMedicine(medicine.id) } });
  };

  const reset = () => {
    setPhase("idle");
    setResult(null);
    setPhoto(null);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const now = new Date();
  const stepText = t(step === 0 ? "stepLabel" : step === 1 ? "stepSalt" : "stepCabinet");
  const initial = (state.name.trim()[0] ?? "").toUpperCase();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        ref={scroll}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: pad.top + space.stack, paddingBottom: pad.bottom + space.group }}
      >
        <View className="flex-row items-center gap-stack">
          <View className="flex-1 flex-row items-center gap-stack">
            <SymbolView {...symbolProps("pills.fill")} size={22} tintColor={c.primary} />
            <T script="en" weight="heavy" className="text-[17px] leading-[24px] text-primary" style={{ letterSpacing: -0.3 }}>
              PillsRead
            </T>
          </View>
          <LangSwitch />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("profile")}
            onPress={() => router.push("/profile")}
            className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-70"
          >
            <View className="items-center justify-center rounded-full bg-primary/10" style={{ width: 38, height: 38 }}>
              {initial ? (
                <T weight="bold" className="text-[15px] leading-[20px] text-primary">
                  {initial}
                </T>
              ) : (
                <SymbolView {...symbolProps("person.fill")} size={20} tintColor={c.primary} />
              )}
            </View>
          </Pressable>
        </View>

        <T weight="heavy" className="mb-inset mt-item text-[28px] leading-[36px]" style={{ letterSpacing: -0.5 }} accessibilityRole="header">
          {t("heroTitle")}
        </T>

        <ScannerBed
          photoUri={photo}
          scanning={phase === "scanning"}
          step={step}
          stepText={stepText}
          takeLabel={t("takePhoto")}
          chooseLabel={t("choosePhoto")}
          onTake={() => pick(true)}
          onChoose={() => pick(false)}
        />

        <View onLayout={(e) => (resultY.current = e.nativeEvent.layout.y)} className="mt-inset">
          {phase === "result" && result ? (
            <ResultView result={result} fromPhoto={fromPhoto} onSave={save} onFindStores={() => router.navigate("/stores")} onScanAnother={reset} />
          ) : phase === "scanning" ? (
            <View className="gap-item" accessibilityLabel={stepText}>
              <View className="h-[40px] w-2/3 rounded-control bg-muted" />
              <View className="h-[30px] w-1/2 rounded-full bg-muted" />
              <View className="h-[96px] rounded-card bg-muted" />
              <View className="flex-row gap-item">
                <View className="h-[110px] flex-1 rounded-card bg-muted" />
                <View className="h-[110px] flex-1 rounded-card bg-muted" />
              </View>
            </View>
          ) : (
            <View>
              <View className="flex-row items-center gap-stack">
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  onSubmitEditing={submit}
                  placeholder={t("searchPlaceholder")}
                  placeholderTextColor={c.mutedForeground}
                  returnKeyType="search"
                  autoCapitalize="words"
                  autoCorrect={false}
                  accessibilityLabel={t("searchPlaceholder")}
                  className="min-h-[52px] flex-1 rounded-control bg-card px-4 text-[16px] text-foreground"
                  style={{ fontFamily: "PlusJakartaSans_500Medium", boxShadow: `0 0 0 1px ${c.border}` }}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("read")}
                  onPress={submit}
                  disabled={!query.trim()}
                  className="min-h-[52px] min-w-[52px] items-center justify-center rounded-control bg-primary active:bg-primary/90"
                  style={{ opacity: query.trim() ? 1 : 0.4 }}
                >
                  <SymbolView {...symbolProps("arrow.right")} size={22} tintColor={c.primaryForeground} />
                </Pressable>
              </View>

              {phase === "notfound" ? (
                <View className="mt-item rounded-card bg-warn-soft p-inset" accessibilityRole="alert">
                  <T weight="bold" className="text-warn">
                    {t("notFoundTitle", { q: missed })}
                  </T>
                  <T className="mt-inline text-[15px] leading-[22px] text-warn">{t("notFoundBody")}</T>
                  <View className="mt-stack flex-row flex-wrap gap-stack">
                    {suggestions.map((name) => (
                      <Pressable
                        key={name}
                        accessibilityRole="button"
                        onPress={() => read(() => sampleResult(name, new Date()))}
                        className="min-h-[44px] justify-center rounded-full bg-card px-4 active:opacity-70"
                      >
                        <T script="en" weight="semibold" className="text-[15px] leading-[22px]">
                          {name}
                        </T>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              <T weight="semibold" className="mb-stack mt-group text-[13px] leading-[19px] text-muted-foreground">
                {t("trySample")}
              </T>
              <View className="flex-row gap-stack">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => read(() => sampleResult("Dolo 650", new Date()))}
                  className="min-h-[64px] flex-1 justify-center rounded-card bg-card px-inset py-stack active:opacity-70"
                  style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}
                >
                  <T script="en" weight="bold">
                    {t("sampleDuplicate")}
                  </T>
                  <T className="text-[13px] leading-[19px] text-danger">{t("sampleDuplicateNote")}</T>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => read(() => sampleResult("Azithral 500", new Date()))}
                  className="min-h-[64px] flex-1 justify-center rounded-card bg-card px-inset py-stack active:opacity-70"
                  style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}
                >
                  <T script="en" weight="bold">
                    {t("sampleClean")}
                  </T>
                  <T script="en" className="text-[13px] leading-[19px] text-muted-foreground">
                    Azithromycin
                  </T>
                </Pressable>
              </View>

              <View className="mt-inset flex-row gap-stack">
                {(
                  [
                    ["viewfinder", "trustRead"],
                    ["shield.fill", "trustSalt"],
                    ["storefront.fill", "trustStores"],
                  ] as const
                ).map(([icon, key]) => (
                  <View key={key} className="flex-1 items-center gap-inline">
                    <SymbolView {...symbolProps(icon, { android: icon === "viewfinder" ? "document_scanner" : undefined })} size={20} tintColor={c.primary} />
                    <T weight="medium" className="text-center text-[13px] leading-[18px] text-muted-foreground">
                      {t(key)}
                    </T>
                  </View>
                ))}
              </View>

              {state.recent.length ? (
                <View>
                  <T weight="semibold" className="mb-stack mt-group text-[13px] leading-[19px] text-muted-foreground">
                    {t("recent")}
                  </T>
                  <View className="overflow-hidden rounded-card bg-card" style={{ boxShadow: "0 1px 2px rgba(15,23,42,0.05)" }}>
                    {state.recent.map(({ result: recent }, i) => (
                      <Pressable
                        key={recent.medicine_name}
                        accessibilityRole="button"
                        onPress={() => {
                          setFromPhoto(false);
                          setPhoto(null);
                          setResult(recent);
                          remember(recent);
                          setPhase("result");
                        }}
                        className="min-h-[64px] flex-row items-center gap-item px-inset py-stack active:bg-secondary"
                      >
                        <View className="flex-1">
                          <T script="en" weight="semibold">
                            {recent.medicine_name}
                          </T>
                          <T script="en" className="text-[15px] leading-[22px] text-muted-foreground">
                            {recent.active_salt}
                          </T>
                        </View>
                        <StatusPill tone={expiryTone[expiryStatus(recent.expiry_date, now)]} label={expiryCountdown(t, recent.expiry_date, now)} dot={false} />
                        {i < state.recent.length - 1 ? <View className="absolute bottom-0 left-inset right-0 h-hairline bg-border" /> : null}
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
