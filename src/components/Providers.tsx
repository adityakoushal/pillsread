"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import type {
  AuthUser,
  CabinetMedicine,
  Language,
  ToastItem,
} from "@/lib/types";
import { INITIAL_DEMO_CABINET } from "@/lib/mock-data";
import { AMPLIFY_BACKEND_KEY, AMPLIFY_BACKEND_URL, isAmplifyConfigured } from "@/lib/amplify";
import { AuthModal } from "./AuthModal";

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  user: AuthUser | null;
  authToken: string | null;
  openAuthModal: () => void;
  signInDemo: (email: string, name?: string) => void;
  signInAmplify: (
    mode: "signin" | "signup",
    email: string,
    password: string,
    name?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
  cabinet: CabinetMedicine[];
  addToCabinet: (med: Omit<CabinetMedicine, "id" | "created_at">) => Promise<boolean>;
  removeFromCabinet: (id: string) => Promise<void>;
  toast: (message: string, type?: ToastItem["type"]) => void;
  isDemoMode: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const CABINET_STORAGE_KEY = "pillsread_cabinet_v1";
const USER_STORAGE_KEY = "pillsread_user_v1";

export function Providers({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cabinet, setCabinet] = useState<CabinetMedicine[]>(INITIAL_DEMO_CABINET);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const isDemoMode = !isAmplifyConfigured();

  // Hydrate persisted cabinet & user from localStorage
  useEffect(() => {
    try {
      const savedCab = window.localStorage.getItem(CABINET_STORAGE_KEY);
      if (savedCab) {
        const parsed = JSON.parse(savedCab) as CabinetMedicine[];
        if (Array.isArray(parsed)) setCabinet(parsed);
      } else {
        window.localStorage.setItem(
          CABINET_STORAGE_KEY,
          JSON.stringify(INITIAL_DEMO_CABINET)
        );
      }
      const savedUser = window.localStorage.getItem(USER_STORAGE_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser) as AuthUser);
      }
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  const toast = useCallback(
    (message: string, type: ToastItem["type"] = "success") => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    []
  );

  const persistCabinet = useCallback((next: CabinetMedicine[]) => {
    setCabinet(next);
    try {
      window.localStorage.setItem(CABINET_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, []);

  const addToCabinet = useCallback(
    async (med: Omit<CabinetMedicine, "id" | "created_at">) => {
      const alreadyExists = cabinet.some(
        (c) =>
          c.medicine_name.toLowerCase() === med.medicine_name.toLowerCase() &&
          c.active_salt.toLowerCase() === med.active_salt.toLowerCase()
      );
      if (alreadyExists) {
        toast(
          language === "hi"
            ? `${med.medicine_name} पहले से कैबिनेट में है।`
            : `${med.medicine_name} is already in your Family Cabinet.`,
          "info"
        );
        return true;
      }

      const newEntry: CabinetMedicine = {
        ...med,
        id: `med-${Date.now()}`,
        user_id: user?.id ?? "demo-user",
        created_at: new Date().toISOString(),
      };

      // Sync to Amplify Gen 3 PostgREST if authenticated on live backend
      if (isAmplifyConfigured() && authToken) {
        try {
          const res = await fetch(`${AMPLIFY_BACKEND_URL}/rest/family_medicines`, {
            method: "POST",
            headers: {
              apikey: AMPLIFY_BACKEND_KEY,
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
              Prefer: "return=representation",
            },
            body: JSON.stringify({
              medicine_name: med.medicine_name,
              active_salt: med.active_salt,
              purpose_plain: med.purpose_plain,
              dosage_timing: med.dosage_timing,
              expiry_date: med.expiry_date,
              language: med.language,
            }),
          });
          if (res.ok) {
            const rows = (await res.json()) as CabinetMedicine[];
            if (rows[0]) {
              persistCabinet([rows[0], ...cabinet]);
              toast(
                language === "hi"
                  ? "Amplify क्लाउड कैबिनेट में सहेजा गया!"
                  : "Saved to your private Amplify Cabinet!",
                "success"
              );
              return true;
            }
          }
        } catch (err) {
          console.warn("Cloud cabinet save failed, falling back locally:", err);
        }
      }

      persistCabinet([newEntry, ...cabinet]);
      toast(
        language === "hi"
          ? `${med.medicine_name} फ़ैमिली कैबिनेट में सहेजा गया!`
          : `Saved ${med.medicine_name} to your Family Cabinet!`,
        "success"
      );
      return true;
    },
    [authToken, cabinet, language, persistCabinet, toast, user?.id]
  );

  const removeFromCabinet = useCallback(
    async (id: string) => {
      if (isAmplifyConfigured() && authToken) {
        try {
          await fetch(
            `${AMPLIFY_BACKEND_URL}/rest/family_medicines?id=eq.${encodeURIComponent(id)}`,
            {
              method: "DELETE",
              headers: {
                apikey: AMPLIFY_BACKEND_KEY,
                Authorization: `Bearer ${authToken}`,
              },
            }
          );
        } catch {
          // Ignore network error and update local state
        }
      }
      persistCabinet(cabinet.filter((m) => m.id !== id));
      toast(
        language === "hi"
          ? "दवा कैबिनेट से हटा दी गई।"
          : "Removed from Family Cabinet.",
        "info"
      );
    },
    [authToken, cabinet, language, persistCabinet, toast]
  );

  const signInDemo = useCallback(
    (email: string, name?: string) => {
      const demoUser: AuthUser = {
        id: "demo-user-01",
        email,
        name: name || email.split("@")[0] || "Demo Family",
      };
      setUser(demoUser);
      setAuthToken("demo-token");
      try {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(demoUser));
      } catch {
        // Ignore
      }
      setAuthModalOpen(false);
      toast(
        language === "hi"
          ? `स्वागत है, ${demoUser.name}!`
          : `Welcome, ${demoUser.name}!`,
        "success"
      );
    },
    [language, toast]
  );

  const signInAmplify = useCallback(
    async (
      mode: "signin" | "signup",
      email: string,
      password: string,
      name?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!isAmplifyConfigured()) {
        signInDemo(email, name);
        return { ok: true };
      }

      try {
        const endpoint =
          mode === "signup"
            ? `${AMPLIFY_BACKEND_URL}/auth/sign-up/email`
            : `${AMPLIFY_BACKEND_URL}/auth/sign-in/email`;

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: AMPLIFY_BACKEND_KEY,
          },
          body: JSON.stringify(
            mode === "signup"
              ? { email, password, name: name || email.split("@")[0] }
              : { email, password }
          ),
        });

        const data = (await res.json().catch(() => ({}))) as {
          user?: AuthUser;
          token?: string;
          message?: string;
        };

        if (!res.ok) {
          return {
            ok: false,
            error: data.message || "Authentication failed. Please check credentials.",
          };
        }

        if (data.user) {
          setUser(data.user);
          try {
            window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
          } catch {
            // Ignore
          }
        }
        if (data.token) setAuthToken(data.token);
        setAuthModalOpen(false);
        toast(
          mode === "signup" ? "Account created & signed in!" : "Signed in!",
          "success"
        );
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not reach Amplify Auth backend." };
      }
    },
    [signInDemo, toast]
  );

  const signOut = useCallback(() => {
    setUser(null);
    setAuthToken(null);
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore
    }
    toast(language === "hi" ? "साइन आउट हो गया।" : "Signed out safely.", "info");
  }, [language, toast]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      user,
      authToken,
      openAuthModal: () => setAuthModalOpen(true),
      signInDemo,
      signInAmplify,
      signOut,
      cabinet,
      addToCabinet,
      removeFromCabinet,
      toast,
      isDemoMode,
    }),
    [
      language,
      user,
      authToken,
      signInDemo,
      signInAmplify,
      signOut,
      cabinet,
      addToCabinet,
      removeFromCabinet,
      toast,
      isDemoMode,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {/* Slide-in Toast Stack */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3.5 text-sm font-medium text-slate-800 shadow-lg backdrop-blur-md"
            >
              {item.type === "success" && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              )}
              {item.type === "error" && (
                <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              )}
              {item.type === "info" && (
                <Info className="h-5 w-5 shrink-0 text-teal-600" />
              )}
              <span className="flex-1 leading-snug">{item.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() =>
                  setToasts((prev) => prev.filter((t) => t.id !== item.id))
                }
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside Providers");
  return ctx;
}
