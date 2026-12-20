"use client";

/**
 * store.ts をReactから使うためのフック。
 */
import { useCallback, useEffect, useState } from "react";
import * as store from "./store";
import type { FavoritePerson, HistoryEntry } from "./store";

export function useMemberStore() {
  const [ready, setReady] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
  }, []);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const available = ready && store.storeAvailable();
  const consent = ready && store.hasConsent();
  const favorites: FavoritePerson[] = ready ? store.favorites() : [];
  const history: HistoryEntry[] = ready ? store.history() : [];

  return {
    ready,
    available,
    consent,
    favorites,
    history,
    setConsent: useCallback(
      (on: boolean) => {
        store.setConsent(on);
        refresh();
      },
      [refresh]
    ),
    addFavorite: useCallback(
      (p: { nickname: string; year: number; month: number; day: number; self: boolean }) => {
        const item = store.addFavorite(p);
        refresh();
        return item;
      },
      [refresh]
    ),
    removeFavorite: useCallback(
      (id: string) => {
        store.removeFavorite(id);
        refresh();
      },
      [refresh]
    ),
    removeHistory: useCallback(
      (id: string) => {
        store.removeHistory(id);
        refresh();
      },
      [refresh]
    ),
    clearHistory: useCallback(() => {
      store.clearHistory();
      refresh();
    }, [refresh]),
    recordReading: store.recordReading,
    openWith: store.openWith,
    readPrefill: store.readPrefill,
  };
}
