import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { tick } from "@/lib/haptics";
import { tempo } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

import { T } from "./T";

const SEGMENT = 56;
const PAD = 3;

/** The sliding English / हिंदी switch: the whole app, results included, follows it. */
export function LangSwitch() {
  const { state, setLang } = useStore();
  const c = useThemeColors();
  const hindi = state.lang === "hi";
  const x = useSharedValue(hindi ? SEGMENT : 0);
  useEffect(() => {
    x.value = withSpring(hindi ? SEGMENT : 0, { dampingRatio: 1, duration: tempo.press });
  }, [hindi, x]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="English / हिंदी"
      accessibilityState={{ checked: hindi }}
      onPress={() => {
        tick();
        setLang(hindi ? "en" : "hi");
      }}
      className="min-h-[44px] justify-center"
    >
      <View className="flex-row rounded-full bg-muted" style={{ padding: PAD, width: SEGMENT * 2 + PAD * 2 }}>
        {/* Style only: an animated style beside className drops the classes in Quick view. */}
        <Animated.View style={[{ position: "absolute", top: PAD, left: PAD, bottom: PAD, width: SEGMENT, borderRadius: 999, backgroundColor: c.card, boxShadow: "0 1px 3px rgba(15,23,42,0.14)" }, thumb]} />
        <View style={{ width: SEGMENT, height: 32 }} className="items-center justify-center">
          <T script="en" weight={hindi ? "medium" : "bold"} className={hindi ? "text-[13px] leading-[18px] text-muted-foreground" : "text-[13px] leading-[18px] text-primary"}>
            EN
          </T>
        </View>
        <View style={{ width: SEGMENT, height: 32 }} className="items-center justify-center">
          <T script="hi" weight={hindi ? "bold" : "medium"} className={hindi ? "text-[13px] leading-[20px] text-primary" : "text-[13px] leading-[20px] text-muted-foreground"}>
            हिंदी
          </T>
        </View>
      </View>
    </Pressable>
  );
}
