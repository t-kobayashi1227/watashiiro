"use client";

/**
 * shop.ts をReactから使うためのフック。
 * サーバー側では常に「デモではない・guest」として描画し（SSRとクライアントの食い違いを防ぐ）、
 * マウント後に実際の状態（sessionStorageとURL）を読み直す。
 */
import { useCallback, useEffect, useState } from "react";
import * as shop from "./shop";
import type { Member, MemberStatus, Mode } from "./shop";

export interface ShopState {
  /** マウント後（実際の状態が読み込めた後）かどうか */
  ready: boolean;
  mode: Mode;
  isDemo: boolean;
  member: Member;
  canRead: boolean;
  canJoin: boolean;
  /** 資料との照合・運営者の確認がまだの鑑定を表示してよいか（運営者用デモ中だけtrue） */
  canShowDraft: boolean;
  subscribe: () => void;
  cancel: () => void;
  resume: () => void;
  fixPayment: () => void;
  demoLogin: () => void;
  logout: () => void;
  setDemoState: (status: MemberStatus) => void;
  endDemo: () => void;
  yen: typeof shop.yen;
  jpDate: typeof shop.jpDate;
  addMonth: typeof shop.addMonth;
  dayBefore: typeof shop.dayBefore;
  todayStr: typeof shop.todayStr;
}

export function useShop(): ShopState {
  const [ready, setReady] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
  }, []);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const currentMode: Mode = ready ? shop.mode() : "free";
  const currentMember: Member = ready ? shop.member() : { status: "guest" };

  return {
    ready,
    mode: currentMode,
    isDemo: ready && currentMode === "demo",
    member: currentMember,
    canRead: ready ? shop.canRead() : true,
    canJoin: ready && shop.canJoin(),
    canShowDraft: ready && shop.canShowDraft(),
    subscribe: useCallback(() => {
      shop.subscribe();
      refresh();
    }, [refresh]),
    cancel: useCallback(() => {
      shop.cancel();
      refresh();
    }, [refresh]),
    resume: useCallback(() => {
      shop.resume();
      refresh();
    }, [refresh]),
    fixPayment: useCallback(() => {
      shop.fixPayment();
      refresh();
    }, [refresh]),
    demoLogin: useCallback(() => {
      shop.demoLogin();
      refresh();
    }, [refresh]),
    logout: useCallback(() => {
      shop.logout();
      refresh();
    }, [refresh]),
    setDemoState: useCallback(
      (status: MemberStatus) => {
        shop.setDemoState(status);
        refresh();
      },
      [refresh]
    ),
    endDemo: shop.endDemo,
    yen: shop.yen,
    jpDate: shop.jpDate,
    addMonth: shop.addMonth,
    dayBefore: shop.dayBefore,
    todayStr: shop.todayStr,
  };
}
