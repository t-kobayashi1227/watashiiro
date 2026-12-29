"use client";

/**
 * shop.ts をReactから使うためのフック。
 * サーバー側では常に「デモではない・guest」として描画し（SSRとクライアントの食い違いを防ぐ）、
 * マウント後に実際の状態（sessionStorageとURL）を読み直す。
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { memberConfig } from "./config";
import * as data from "./member-data";
import * as shop from "./shop";
import type { Member, MemberStatus, Mode } from "./shop";

/* 会員限定（mode: "paid"）のときだけ、本当の会員状態を見張る。それ以外では余計な通信をしない */
const noSubscribe = () => () => undefined;

export interface ShopState {
  /** マウント後（実際の状態が読み込めた後）かどうか */
  ready: boolean;
  mode: Mode;
  isDemo: boolean;
  member: Member;
  /** 会員状態を確かめ終わったか（会員限定のときは、サーバーの返事を待つ） */
  memberReady: boolean;
  /** 会員状態を確かめられなかったときのお知らせ */
  memberError: string | null;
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
  const watching = memberConfig.mode === "paid";
  const account = useSyncExternalStore(watching ? data.subscribe : noSubscribe, data.getSnapshot, data.getServerSnapshot);
  const isPaid = currentMode === "paid";
  const currentMember: Member = !ready ? { status: "guest" } : isPaid ? (account.membership ?? { status: "guest" }) : shop.member();
  const memberError = isPaid ? account.membershipError : null;
  const memberReady = ready && (!isPaid || (account.authChecked && (account.user === null || account.membership !== null || memberError !== null)));

  return {
    ready,
    mode: currentMode,
    isDemo: ready && currentMode === "demo",
    member: currentMember,
    memberReady,
    memberError,
    canRead: isPaid ? shop.grantsPremium(currentMember) : ready ? shop.canRead() : true,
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
