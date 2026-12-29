"use client";

/**
 * お気に入り・履歴・保存への同意を、Reactから使うためのフック。
 * 保存先（この端末／会員アカウント）の切りかえは member-data.ts が受け持つ。
 */
import { useSyncExternalStore } from "react";
import * as data from "./member-data";
import * as store from "./store";

export function useMemberStore() {
  const s = useSyncExternalStore(data.subscribe, data.getSnapshot, data.getServerSnapshot);
  return {
    ready: s.ready,
    available: s.ready && s.available,
    consent: s.ready && s.consent,
    favorites: s.favorites,
    history: s.history,
    backend: s.backend,
    loading: s.loading,
    error: s.error,
    setConsent: data.setConsent,
    addFavorite: data.addFavorite,
    removeFavorite: data.removeFavorite,
    removeHistory: data.removeHistory,
    clearHistory: data.clearHistory,
    recordReading: data.recordReading,
    openWith: store.openWith,
    readPrefill: store.readPrefill,
  };
}

/** ログイン・ログアウト・退会と、この端末の記録の引っ越し */
export function useAccount() {
  const s = useSyncExternalStore(data.subscribe, data.getSnapshot, data.getServerSnapshot);
  return {
    ready: s.ready,
    loginEnabled: s.loginEnabled,
    authChecked: s.authChecked,
    user: s.user,
    membership: s.membership,
    membershipError: s.membershipError,
    reloadMembership: data.reloadMembership,
    localCounts: s.localCounts,
    signIn: data.signIn,
    signUp: data.signUp,
    requestPasswordReset: data.requestPasswordReset,
    setNewPassword: data.setNewPassword,
    changePassword: data.changePassword,
    signOut: data.signOut,
    deleteAccount: data.deleteAccount,
    importLocalToAccount: data.importLocalToAccount,
    clearLocalCopy: data.clearLocalCopy,
  };
}
