import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { type Key, translate } from "./i18n";
import { type CabinetMedicine, DAY, exampleCabinet, type Lang, type MedicineResult, sampleResult, SHARE_TTL } from "./medicine";

type Share = { token: string; expiresAt: number };

type State = {
  lang: Lang;
  name: string;
  cabinet: CabinetMedicine[];
  /** "place|medicine" → when it was marked found here. */
  found: Record<string, number>;
  share: Share | null;
  recent: { result: MedicineResult; at: number }[];
  /** The medicine the Stores tab looks for. */
  current: MedicineResult | null;
};

const STORAGE_KEY = "pillsread.v1";

function initialState(): State {
  const now = new Date();
  return {
    lang: "en",
    name: "",
    cabinet: exampleCabinet(now),
    found: {},
    share: null,
    recent: [
      { result: sampleResult("Pan 40", now), at: now.getTime() - DAY },
      { result: sampleResult("Telma 40", now), at: now.getTime() - 3 * DAY },
    ],
    current: null,
  };
}

function makeId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
}

type Store = {
  state: State;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  setLang: (lang: Lang) => void;
  setName: (name: string) => void;
  setCurrent: (result: MedicineResult | null) => void;
  remember: (result: MedicineResult) => void;
  saveMedicine: (result: MedicineResult) => CabinetMedicine;
  removeMedicine: (id: string) => void;
  restoreMedicine: (medicine: CabinetMedicine) => void;
  clearExamples: () => void;
  markFound: (placeId: string, medicine: string) => void;
  unmarkFound: (placeId: string, medicine: string) => void;
  createShare: () => Share;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState((prev) => ({ ...prev, ...(JSON.parse(raw) as Partial<State>) }));
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const update = useCallback((patch: (prev: State) => Partial<State>) => {
    loaded.current = true;
    setState((prev) => ({ ...prev, ...patch(prev) }));
  }, []);

  const store = useMemo<Store>(
    () => ({
      state,
      t: (key, vars) => translate(state.lang, key, vars),
      setLang: (lang) => update(() => ({ lang })),
      setName: (name) => update(() => ({ name })),
      setCurrent: (current) => update(() => ({ current })),
      remember: (result) =>
        update((prev) => ({
          current: result,
          recent: [{ result, at: Date.now() }, ...prev.recent.filter((r) => r.result.medicine_name !== result.medicine_name)].slice(0, 5),
        })),
      saveMedicine: (result) => {
        const medicine: CabinetMedicine = {
          id: makeId(),
          medicine_name: result.medicine_name,
          active_salt: result.active_salt,
          purpose_plain: result.purpose_plain,
          dosage_timing: result.dosage_timing,
          expiry_date: result.expiry_date,
          created_at: Date.now(),
        };
        update((prev) => ({ cabinet: [medicine, ...prev.cabinet] }));
        return medicine;
      },
      removeMedicine: (id) => update((prev) => ({ cabinet: prev.cabinet.filter((m) => m.id !== id) })),
      restoreMedicine: (medicine) => update((prev) => (prev.cabinet.some((m) => m.id === medicine.id) ? {} : { cabinet: [medicine, ...prev.cabinet] })),
      clearExamples: () => update((prev) => ({ cabinet: prev.cabinet.filter((m) => !m.example) })),
      markFound: (placeId, medicine) => update((prev) => ({ found: { ...prev.found, [`${placeId}|${medicine}`]: Date.now() } })),
      unmarkFound: (placeId, medicine) =>
        update((prev) => {
          const { [`${placeId}|${medicine}`]: _removed, ...found } = prev.found;
          return { found };
        }),
      createShare: () => {
        const share = { token: makeId(), expiresAt: Date.now() + SHARE_TTL };
        update(() => ({ share }));
        return share;
      },
    }),
    [state, update],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore needs StoreProvider");
  return store;
}
