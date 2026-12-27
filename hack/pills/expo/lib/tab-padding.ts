import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/** Top and bottom padding for a tab screen's scroll content: iOS insets it natively, Android and Quick view do not. */
export function useTabPadding(): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { top: 0, bottom: 0 };
  if (Platform.OS === "android") return { top: insets.top, bottom: 0 };
  return { top: insets.top, bottom: clearance };
}
