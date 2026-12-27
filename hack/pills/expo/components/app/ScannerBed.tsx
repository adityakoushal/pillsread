import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import { useReduceMotion } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { brandGradient, brandInk, innerRadius, radius, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { T } from "./T";

const BAND = 64;
const INSET = 12;

function Laser({ height }: { height: number }) {
  const c = useThemeColors();
  const reduceMotion = useReduceMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (!height) return;
    if (reduceMotion) {
      y.value = (height - BAND) / 2;
      return;
    }
    y.value = -BAND * 0.6;
    y.value = withRepeat(withTiming(height - BAND, { duration: 1150, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(y);
  }, [height, reduceMotion, y]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, right: 0, top: 0, height: BAND }, sweep]}>
      <LinearGradient colors={[`${c.glow}00`, `${c.glow}59`]} style={{ flex: 1 }} />
      <View style={{ height: 2.5, backgroundColor: c.glow, boxShadow: `0 0 14px 2px ${c.glow}` }} />
    </Animated.View>
  );
}

function Bracket({ corner }: { corner: "tl" | "tr" | "bl" | "br" }) {
  const c = useThemeColors();
  const top = corner[0] === "t";
  const left = corner[1] === "l";
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        width: 26,
        height: 26,
        [top ? "top" : "bottom"]: 16,
        [left ? "left" : "right"]: 16,
        borderColor: c.glow,
        [top ? "borderTopWidth" : "borderBottomWidth"]: 3,
        [left ? "borderLeftWidth" : "borderRightWidth"]: 3,
        [`border${top ? "Top" : "Bottom"}${left ? "Left" : "Right"}Radius`]: 10,
      }}
    />
  );
}

type Props = {
  photoUri: string | null;
  scanning: boolean;
  step: number;
  stepText: string;
  takeLabel: string;
  chooseLabel: string;
  onTake: () => void;
  onChoose: () => void;
};

/** The slate scanner bed: the strip lies on it and one green line reads it. */
export function ScannerBed({ photoUri, scanning, step, stepText, takeLabel, chooseLabel, onTake, onChoose }: Props) {
  const c = useThemeColors();
  const [height, setHeight] = useState(0);
  const buttonRadius = innerRadius(radius.hero, INSET);
  return (
    <View className="overflow-hidden rounded-hero bg-bed" style={{ boxShadow: "0 10px 28px rgba(15,23,42,0.22)" }}>
      <View style={{ aspectRatio: 16 / 10 }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
        <Image
          source={photoUri ? { uri: photoUri } : require("../../assets/strip.jpg")}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessibilityLabel="Medicine strip"
        />
        <Bracket corner="tl" />
        <Bracket corner="tr" />
        <Bracket corner="bl" />
        <Bracket corner="br" />
        {scanning ? <Laser height={height} /> : null}
        {scanning ? (
          <View className="absolute bottom-0 left-0 right-0 items-center pb-item" pointerEvents="none">
            <View className="flex-row items-center gap-stack rounded-full bg-bed/90 px-4 py-2" accessibilityLiveRegion="polite">
              <View className="flex-row gap-inline">
                {[0, 1, 2].map((i) => (
                  <View key={i} className={cn("rounded-full", i <= step ? "bg-glow" : "bg-bed-muted/40")} style={{ width: 6, height: 6 }} />
                ))}
              </View>
              <T weight="semibold" className="text-[15px] leading-[22px] text-bed-foreground">
                {stepText}
              </T>
            </View>
          </View>
        ) : null}
      </View>
      <View className="flex-row gap-stack" style={{ padding: INSET, opacity: scanning ? 0.45 : 1 }}>
        <Pressable accessibilityRole="button" disabled={scanning} onPress={onTake} className="flex-1 active:opacity-80">
          <LinearGradient
            colors={brandGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ minHeight: 52, borderRadius: buttonRadius, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 12 }}
          >
            <SymbolView {...symbolProps("camera.fill")} size={20} tintColor={brandInk} />
            <T weight="bold" style={{ color: brandInk }}>
              {takeLabel}
            </T>
          </LinearGradient>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={scanning}
          onPress={onChoose}
          className="min-h-[52px] flex-1 flex-row items-center justify-center gap-stack bg-bed-foreground/10 px-3 active:bg-bed-foreground/20"
          style={{ borderRadius: buttonRadius }}
        >
          <SymbolView {...symbolProps("photo")} size={20} tintColor={c.bedForeground} />
          <T weight="semibold" className="text-bed-foreground">
            {chooseLabel}
          </T>
        </Pressable>
      </View>
    </View>
  );
}
