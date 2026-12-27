import { Text, type TextProps } from "react-native";

import type { Lang } from "@/lib/medicine";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Weight = "regular" | "medium" | "semibold" | "bold" | "heavy";

const families: Record<Lang, Record<Weight, string>> = {
  en: {
    regular: "PlusJakartaSans_400Regular",
    medium: "PlusJakartaSans_500Medium",
    semibold: "PlusJakartaSans_600SemiBold",
    bold: "PlusJakartaSans_700Bold",
    heavy: "PlusJakartaSans_800ExtraBold",
  },
  hi: {
    regular: "NotoSansDevanagari_400Regular",
    medium: "NotoSansDevanagari_500Medium",
    semibold: "NotoSansDevanagari_600SemiBold",
    bold: "NotoSansDevanagari_700Bold",
    heavy: "NotoSansDevanagari_700Bold",
  },
};

interface TProps extends TextProps {
  weight?: Weight;
  /** Force a script, for text that is always in one language (the हिंदी label, a medicine name). */
  script?: Lang;
}

/** The app's text: Plus Jakarta Sans in English, Noto Sans Devanagari in Hindi. Body size by default. */
export function T({ weight = "regular", script, className, style, ...props }: TProps) {
  const { state } = useStore();
  return (
    <Text
      className={cn("text-[17px] leading-[24px] text-foreground", className)}
      style={[{ fontFamily: families[script ?? state.lang][weight] }, style]}
      {...props}
    />
  );
}
