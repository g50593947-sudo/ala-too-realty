"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Currency } from "@/lib/format";

type Ctx = {
  currency: Currency;
  /** Посетитель сам переключил валюту */
  currencyChosen: boolean;
  setCurrency: (c: Currency) => void;
  favorites: number[];
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => void;
  ready: boolean;
};

const AppContext = createContext<Ctx | null>(null);

const FAV_KEY = "ala-too:favorites";
const CUR_KEY = "ala-too:currency";

export function Providers({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [currencyChosen, setCurrencyChosen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const f = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      if (Array.isArray(f)) setFavorites(f.filter((x) => Number.isInteger(x)));
      const c = localStorage.getItem(CUR_KEY);
      if (c === "USD" || c === "KGS") {
        setCurrencyState(c);
        setCurrencyChosen(true);
      }
    } catch {}
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === FAV_KEY) setFavorites(JSON.parse(e.newValue || "[]"));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    setCurrencyChosen(true);
    localStorage.setItem(CUR_KEY, c);
  }, []);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ currency, currencyChosen, setCurrency, favorites, isFavorite: (id: number) => favorites.includes(id), toggleFavorite, ready }),
    [currency, currencyChosen, setCurrency, favorites, toggleFavorite, ready],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp вне Providers");
  return ctx;
}
