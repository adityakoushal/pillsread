import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import type { Key } from "./i18n";

// The one list of tabs: the phone layout and the Quick view layout both map over it.
export const tabs: { name: string; title: Key; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: AndroidSymbol }[] = [
  { name: "index", title: "tabScan", sf: { default: "viewfinder", selected: "viewfinder" }, md: "document_scanner", web: "document_scanner" },
  { name: "stores", title: "tabStores", sf: { default: "storefront", selected: "storefront.fill" }, md: "storefront", web: "storefront" },
  { name: "cabinet", title: "tabCabinet", sf: { default: "cross.case", selected: "cross.case.fill" }, md: "medical_services", web: "medical_services" },
];

export const accent = "#0f766e";
export const accentTint = "#ccfbf1";
