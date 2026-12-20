import { beforeEach, describe, expect, it } from "vitest";
import * as shop from "@/lib/member/shop";
import { memberConfig } from "@/lib/member/config";

/**
 * 会員状態・デモ切替（src/lib/member/shop.ts）の確認。
 * 元データ：tests/run-member-tests.js（日付計算・デモの状態遷移・本番で#demoが無効なこと）
 * テスト環境（vitest, environment: "node"）には window がないため、
 * ここで最小限の window（sessionStorage・location）を用意する。
 */
function makeStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => (store.has(k) ? (store.get(k) as string) : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
}

function setLocation(hash: string, search = "") {
  (globalThis.window as unknown as { location: { hash: string; search: string; pathname: string } }).location = {
    hash,
    search,
    pathname: "/",
  };
}

beforeEach(() => {
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis.window as unknown as { sessionStorage: ReturnType<typeof makeStorage> }).sessionStorage = makeStorage();
  setLocation("", "");
  memberConfig.environment = "preview";
  memberConfig.mode = "free";
});

describe("日付・料金の計算", () => {
  it("1/31の次回請求日は月末（2月28日）になる", () => {
    expect(shop.addMonth("2026-01-31")).toBe("2026-02-28");
  });
  it("うるう年の2月は29日まである", () => {
    expect(shop.addMonth("2028-01-31")).toBe("2028-02-29");
  });
  it("年をまたいでも1か月後になる", () => {
    expect(shop.addMonth("2026-12-18")).toBe("2027-01-18");
  });
  it("月額料金は480円と表示する", () => {
    expect(shop.yen(memberConfig.plan.price)).toBe("480円");
  });
  it("和暦ふうの日付表示になる", () => {
    expect(shop.jpDate("2026-03-05")).toBe("2026年3月5日");
  });
});

describe("通常の訪問者（#demoなし・mode: free）", () => {
  it("会員登録なしで、すべて読める", () => {
    expect(shop.mode()).toBe("free");
    expect(shop.canRead()).toBe(true);
    expect(shop.canJoin()).toBe(false);
    expect(shop.member().status).toBe("guest");
  });
});

describe("運営者用デモ（#demo）の会員状態", () => {
  it("#demoを付けると、はじめは未ログインで読めない", () => {
    setLocation("#demo");
    expect(shop.mode()).toBe("demo");
    expect(shop.member().status).toBe("guest");
    expect(shop.canRead()).toBe(false);
    expect(shop.canJoin()).toBe(true);
  });

  it("デモで申し込むと読めるようになる", () => {
    setLocation("#demo");
    shop.subscribe();
    expect(shop.member().status).toBe("active");
    expect(shop.canRead()).toBe(true);
  });

  it("解約しても、次回請求日の前日までは読める", () => {
    setLocation("#demo");
    shop.subscribe();
    shop.cancel();
    const v = shop.member();
    expect(v.status).toBe("canceled");
    expect(shop.canRead()).toBe(true);
  });

  it("解約を取り消すと、また自動更新される", () => {
    setLocation("#demo");
    shop.subscribe();
    shop.cancel();
    shop.resume();
    expect(shop.member().status).toBe("active");
  });

  it("期間が終わっていたら、期間終了（読めない）になる", () => {
    setLocation("#demo");
    shop.setDemoState("canceled");
    // 次回請求日の前日より前の日付に書き換えて、期間が終わった状態を再現する
    const past = "2000-01-01";
    const raw = JSON.parse(window.sessionStorage.getItem("watashiiro-demo-member") || "{}");
    window.sessionStorage.setItem("watashiiro-demo-member", JSON.stringify({ ...raw, accessUntil: past }));
    expect(shop.member().status).toBe("expired");
    expect(shop.canRead()).toBe(false);
  });

  it("お支払いエラー中も、設定どおり読める", () => {
    setLocation("#demo");
    shop.setDemoState("past_due");
    expect(shop.canRead()).toBe(true);
  });

  it("デモのログイン・ログアウトができる", () => {
    setLocation("#demo");
    shop.demoLogin();
    expect(shop.member().status).toBe("registered");
    shop.logout();
    expect(shop.member().status).toBe("guest");
  });
});

describe("本番（environment: production）では#demoが効かない", () => {
  it("#demoを付けても、通常の訪問者のまま", () => {
    memberConfig.environment = "production";
    setLocation("#demo");
    expect(shop.mode()).toBe("free");
    expect(shop.canJoin()).toBe(false);
  });
});
