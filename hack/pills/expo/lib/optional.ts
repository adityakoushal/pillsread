import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// Both packages were added after the first shell: load them only where their native side exists.
const hasPicker = Platform.OS === "web" || !!requireOptionalNativeModule("ExponentImagePicker");
const hasClipboard = Platform.OS === "web" || !!requireOptionalNativeModule("ExpoClipboard");

export const ImagePicker = hasPicker ? (require("expo-image-picker") as typeof import("expo-image-picker")) : null;
export const Clipboard = hasClipboard ? (require("expo-clipboard") as typeof import("expo-clipboard")) : null;
