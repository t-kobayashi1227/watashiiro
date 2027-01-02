"use client";

/**
 * マイページ（会員情報・お気に入りの人・鑑定履歴）
 * 元データ：mypage.html / js/page-mypage.js
 * 会員情報：ログイン中は、サーバーで確かめた本当の状態を出す（RealMemberBody）。
 * 申し込み・解約の画面は、決済をつなぐまで運営者用デモ（#demo）専用。
 * お気に入り・履歴は、同意したときだけ保存する。
 * 保存先は、ログインしていなければこの端末（ブラウザ）の中、ログイン中なら会員アカウント（サーバー）。
 */
import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { CrownIcon } from "@/components/premium/CrownIcon";
import { Fold } from "@/components/ui/Fold";
import { BirthSelects } from "@/components/diagnosis/BirthSelects";
import { NumBadge } from "@/components/ui/NumBadge";
import { useShop } from "@/lib/member/useShop";
import { useAccount, useMemberStore } from "@/lib/member/useMemberStore";
import { demoAllowed } from "@/lib/member/shop";
import { AccountCard } from "./AccountCard";
import { RealMemberBody } from "./RealMemberBody";
import { calcC, parseBirth } from "@/lib/numerology";
import { getFree } from "@/lib/content";
import { memberConfig } from "@/lib/member/config";
import type { ShopState } from "@/lib/member/useShop";
import type { NumerologyNumber } from "@/types/watashiiro";

function Locked({ title }: { title: string }) {
  return (
    <>
      <p className="text-sm text-text-soft">「{title}」は、プレミアム会員の機能です。</p>
      <Link href="/premium#plan" className="btn btn--ghost btn--block">
        プレミアムについて見る
      </Link>
    </>
  );
}

/** 会員だけの機能を出す前の確認。使ってよければ null を返す */
function memberGate(shop: ShopState, title: string): ReactNode {
  if (!shop.memberReady) {
    return (
      <p className="text-sm text-text-soft" role="status">
        読み込んでいます…
      </p>
    );
  }
  if (shop.memberError) return <p className="text-sm text-text-soft">会員情報を確認できしだい、ここに表示します。</p>;
  return shop.canRead ? null : <Locked title={title} />;
}

function ConsentBox({ what, onAgree, cloud }: { what: string; onAgree: () => void; cloud: boolean }) {
  const [checked, setChecked] = useState(false);
  return (
    <div className="consent">
      <p>{what}を使うには、保存についての同意が必要です。</p>
      <ul className="list-disc space-y-1 pl-[1.2em] text-sm leading-7 text-text-soft">
        <li>保存するもの：お気に入りの人のニックネームと生年月日、読んだ鑑定の入力内容（名前・生年月日）と日付</li>
        {cloud ? (
          <li>
            保存する場所：わたしいろの会員アカウントとして、会社のコンピューター（サーバー）に保存します。ログインすれば、別のスマホやパソコンからでも同じ内容を見られます
          </li>
        ) : (
          <li>
            保存する場所：今お使いのこのスマホやパソコンの中だけです。わたしいろの会社には保存されません。そのため、別のスマホやパソコンで開いたり、ブラウザを変えたりすると見られなくなります（鑑定をひらくときは、鑑定文をつくるために入力内容をそのつど送りますが、残しません）
          </li>
        )}
        <li>いつでも、このページから削除できます。同意をやめると、保存したものはすべて消えます{cloud ? "。退会したときも、すべて消えます" : ""}</li>
        <li>お相手の生年月日を登録するときは、できるだけご本人の了承を得てください</li>
      </ul>
      <label className="agree">
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} /> 上の内容に同意して、保存を使う
      </label>
      <button type="button" className="btn btn--primary btn--block" disabled={!checked} onClick={onAgree}>
        同意して使う
      </button>
    </div>
  );
}

function StoreError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="pw-state pw-state--warn" role="alert">
      {message}
    </p>
  );
}

function MemberCard({ shop }: { shop: ShopState }) {
  const [view, setView] = useState<"idle" | "cancel-confirm" | "checkout">("idle");
  const [agree, setAgree] = useState(false);
  const account = useAccount();
  const v = shop.member;
  const price = shop.yen(memberConfig.plan.price);

  let body: ReactNode;

  if (shop.mode === "hidden") {
    body = <p>ただいま準備中です。</p>;
  } else if (shop.mode !== "demo" && account.user) {
    body = <RealMemberBody member={account.membership} error={account.membershipError} onRetry={account.reloadMembership} />;
  } else if (shop.mode === "paid") {
    body = (
      <>
        <p>ログインすると、会員情報を確認できます。</p>
        <p className="text-sm text-text-soft">プレミアム会員のお申し込みの受付は、ただいま準備中です。</p>
      </>
    );
  } else if (shop.mode === "free") {
    body = (
      <>
        <p>プレミアム会員の受付は、ただいま準備中です。いまは、すべての鑑定を無料でお楽しみいただけます。</p>
        {demoAllowed() && (
          <p className="text-sm text-text-soft">
            会員まわりの画面を試しに見てみたいときは、アドレスの最後に <code>?demo=1</code> を付けてこのページを開いてください（運営者用デモ。お金は動きません）。
          </p>
        )}
      </>
    );
  } else if (v.status === "guest") {
    body = (
      <>
        <p>ログインすると、会員情報の確認や、プレミアム会員のお申し込みができます。</p>
        <p className="demo-badge">デモ：実際のログインは行いません</p>
        <button type="button" className="btn btn--primary btn--block" onClick={shop.demoLogin}>
          デモでログインする
        </button>
      </>
    );
  } else if (view === "cancel-confirm") {
    const until = shop.jpDate(shop.dayBefore(v.nextBilling));
    body = (
      <div className="paper co-card">
        <h3>解約手続き</h3>
        <p>解約すると、次回から自動更新されず、お支払いは発生しません。</p>
        <dl className="co-dl">
          <div>
            <dt>ご利用いただける期間</dt>
            <dd>{until}まで</dd>
          </div>
          <div>
            <dt>それ以降</dt>
            <dd>無料の診断・図鑑・今日の基本運勢は、これまでどおりご利用いただけます</dd>
          </div>
        </dl>
        <div className="btn-row">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              shop.cancel();
              setView("idle");
            }}
          >
            解約する
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setView("idle")}>
            やめる
          </button>
        </div>
      </div>
    );
  } else if (view === "checkout") {
    const nextBilling = shop.jpDate(shop.addMonth(shop.todayStr()));
    body = (
      <div className="paper co-card">
        <p className="demo-badge">これはデモ画面です。実際のお支払いは発生しません。</p>
        <h3>
          {memberConfig.plan.title}
          <br />
          お申し込み内容の確認
        </h3>
        <dl className="co-dl pw-terms">
          <div>
            <dt>月額料金</dt>
            <dd>{price}（税込）</dd>
          </div>
          <div>
            <dt>更新</dt>
            <dd>毎月自動で更新されます</dd>
          </div>
          <div>
            <dt>次回請求日</dt>
            <dd>今日お申し込みの場合、{nextBilling}（以後、毎月同じ日）</dd>
          </div>
          <div>
            <dt>解約方法</dt>
            <dd>マイページの「解約手続き」から、いつでもできます</dd>
          </div>
        </dl>
        <label className="agree">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> 上の内容（毎月の自動更新を含む）を確認しました
        </label>
        <div className="btn-row">
          <button
            type="button"
            className="btn btn--primary"
            disabled={!agree}
            onClick={() => {
              shop.subscribe();
              setView("idle");
              setAgree(false);
            }}
          >
            デモで申し込む
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setView("idle")}>
            やめる
          </button>
        </div>
      </div>
    );
  } else if (v.status === "registered" || v.status === "expired") {
    body = (
      <>
        <p>{v.status === "expired" ? "プレミアム会員の期間が終了しました。" : "プレミアム会員ではありません。"}</p>
        <p className="pw-lead">
          月額<b>{price}</b>で、すべてのプレミアム鑑定が楽しめます。
        </p>
        {shop.canJoin && (
          <button type="button" className="btn btn--primary btn--block" onClick={() => setView("checkout")}>
            プレミアム鑑定を楽しむ
          </button>
        )}
      </>
    );
  } else if (v.status === "active") {
    body = (
      <>
        <p className="my-state">プレミアム会員です</p>
        <dl className="co-dl">
          <div>
            <dt>プラン</dt>
            <dd>{memberConfig.plan.title}</dd>
          </div>
          <div>
            <dt>月額料金</dt>
            <dd>{price}（税込）</dd>
          </div>
          <div>
            <dt>会員になった日</dt>
            <dd>{shop.jpDate(v.since)}</dd>
          </div>
          <div>
            <dt>次回請求日</dt>
            <dd>{shop.jpDate(v.nextBilling)}</dd>
          </div>
          <div>
            <dt>自動更新</dt>
            <dd>あり（毎月）</dd>
          </div>
        </dl>
        <div className="my-cancel">
          <button type="button" className="btn btn--ghost btn--block" onClick={() => setView("cancel-confirm")}>
            解約手続き
          </button>
        </div>
      </>
    );
  } else if (v.status === "past_due") {
    body = (
      <>
        <p className="pw-state pw-state--warn">お支払いを確認できませんでした。お手数ですが、お支払い方法をご確認・更新してください。</p>
        <dl className="co-dl">
          <div>
            <dt>月額料金</dt>
            <dd>{price}（税込）</dd>
          </div>
          <div>
            <dt>お支払い予定日</dt>
            <dd>{shop.jpDate(v.nextBilling)}</dd>
          </div>
        </dl>
        <p className="text-sm text-text-soft">お支払い方法を更新すると、自動でもう一度お支払いの手続きが行われます。確認できるまでの間も、プレミアム鑑定はご利用いただけます。</p>
        <button type="button" className="btn btn--primary btn--block" onClick={shop.fixPayment}>
          お支払い方法を更新する
        </button>
        <div className="my-cancel">
          <button type="button" className="btn btn--ghost btn--block" onClick={() => setView("cancel-confirm")}>
            解約手続き
          </button>
        </div>
      </>
    );
  } else if (v.status === "canceled") {
    body = (
      <>
        <p className="my-state">解約手続き済みです</p>
        <dl className="co-dl">
          <div>
            <dt>ご利用いただける期間</dt>
            <dd>{shop.jpDate(v.accessUntil)}まで</dd>
          </div>
          <div>
            <dt>自動更新</dt>
            <dd>停止しています（これ以上お支払いは発生しません）</dd>
          </div>
        </dl>
        <button type="button" className="btn btn--ghost btn--block" onClick={shop.resume}>
          解約を取り消して、続ける
        </button>
      </>
    );
  }

  return (
    <section className="paper prem-frame my-card" aria-labelledby="h-member">
      <CrownIcon />
      <h2 id="h-member">会員情報</h2>
      {body}
      {shop.isDemo && v.status !== "guest" && (
        <>
          <p className="demo-badge">デモ表示：実際のお支払い・解約は行われません</p>
          <button type="button" className="link-btn" onClick={shop.logout}>
            ログアウト（デモ）
          </button>
        </>
      )}
    </section>
  );
}

function FavoritesSection({ shop }: { shop: ShopState }) {
  const store = useMemberStore();
  const gate = memberGate(shop, "お気に入りの人の登録");
  const [nickname, setNickname] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [self, setSelf] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    try {
      const birth = parseBirth(year, month, day);
      store.addFavorite({ nickname: nickname.trim(), year: birth.year, month: birth.month, day: birth.day, self });
      setNickname("");
      setYear("");
      setMonth("");
      setDay("");
      setSelf(false);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section className="paper my-card" id="favorites" aria-labelledby="h-fav">
      <h2 id="h-fav">お気に入りの人</h2>
      <StoreError message={store.error} />
      {gate ? (
        gate
      ) : store.loading && !store.consent ? (
        <p className="text-sm text-text-soft" role="status">
          読み込んでいます…
        </p>
      ) : !store.available ? (
        <p className="text-sm text-text-soft">このブラウザでは保存が使えません。</p>
      ) : !store.consent ? (
        <ConsentBox what="お気に入りの人の登録" cloud={store.backend === "cloud"} onAgree={() => store.setConsent(true)} />
      ) : (
        <>
          {store.favorites.length === 0 ? (
            <p className="text-sm text-text-soft">まだ登録されていません。</p>
          ) : (
            <ul className="fav-list">
              {store.favorites.map((p) => {
                const c = calcC(p.year, p.month, p.day) as NumerologyNumber;
                const f = getFree(c);
                return (
                  <li key={p.id} className="fav">
                    {f && <NumBadge number={f.number} hex={f.hex} size="sm" />}
                    <div className="fav-body">
                      <b>
                        {p.nickname || "（なまえなし）"}
                        {p.self && <span className="fav-self">わたし</span>}
                      </b>
                      <small>
                        {p.year}年{p.month}月{p.day}日生まれ・{f?.color}
                      </small>
                      <div className="fav-acts">
                        <button type="button" className="link-btn" onClick={() => store.openWith("/monthly", { year: String(p.year), month: String(p.month), day: String(p.day) })}>
                          今月の運勢
                        </button>
                        {!p.self && shop.canShowDraft && (
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => {
                              const me = store.favorites.find((x) => x.self);
                              const input: Record<string, string> = { pyear: String(p.year), pmonth: String(p.month), pday: String(p.day) };
                              if (me) {
                                input.year = String(me.year);
                                input.month = String(me.month);
                                input.day = String(me.day);
                              }
                              store.openWith("/aisho", input);
                            }}
                          >
                            相性を占う
                          </button>
                        )}
                        <button type="button" className="link-btn link-btn--del" onClick={() => store.removeFavorite(p.id)}>
                          削除
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Fold title="お気に入りの人を追加する">
            <form onSubmit={handleAdd} noValidate className="fav-form">
              <label>
                ニックネーム
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={20}
                  autoComplete="off"
                  placeholder="例：はなちゃん"
                  className="mt-1 min-h-[52px] w-full border border-line bg-bg px-3.5 py-2.5 text-base text-text"
                  style={{ borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" }}
                />
              </label>
              <fieldset className="mb-3 border-0 p-0">
                <legend className="mb-1.5 text-sm">生年月日</legend>
                <BirthSelects year={year} month={month} day={day} onChange={(f, v) => (f === "year" ? setYear(v) : f === "month" ? setMonth(v) : setDay(v))} />
              </fieldset>
              <label className="agree">
                <input type="checkbox" checked={self} onChange={(e) => setSelf(e.target.checked)} /> これは自分（「今月のわたし」などで使います）
              </label>
              {error && (
                <p className="mb-2 text-sm text-[#8e3b3b]" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="btn btn--primary btn--block">
                登録する
              </button>
            </form>
          </Fold>
        </>
      )}
    </section>
  );
}

function HistorySection({ shop }: { shop: ShopState }) {
  const store = useMemberStore();
  const gate = memberGate(shop, "鑑定履歴の保存");

  return (
    <section className="paper my-card" id="history" aria-labelledby="h-hist">
      <h2 id="h-hist">鑑定履歴</h2>
      <StoreError message={store.error} />
      {gate ? (
        gate
      ) : store.loading && !store.consent ? (
        <p className="text-sm text-text-soft" role="status">
          読み込んでいます…
        </p>
      ) : !store.available ? (
        <p className="text-sm text-text-soft">このブラウザでは保存が使えません。</p>
      ) : !store.consent ? (
        <ConsentBox what="鑑定履歴の保存" cloud={store.backend === "cloud"} onAgree={() => store.setConsent(true)} />
      ) : (
        <>
          <p className="text-sm text-text-soft">読んだプレミアム鑑定が、自動でここに残ります（最大50件）。</p>
          {store.history.length === 0 ? (
            <p className="text-sm text-text-soft">まだ履歴はありません。</p>
          ) : (
            <>
              <ul className="hist-list">
                {store.history.map((x) => (
                  <li key={x.id} className="hist">
                    <div>
                      <small>{shop.jpDate(x.date)}</small>
                      <b>{x.title}</b>
                      <small>{x.label}</small>
                    </div>
                    <div className="fav-acts">
                      <button type="button" className="link-btn" onClick={() => store.openWith(x.page, x.input)}>
                        もう一度ひらく
                      </button>
                      <button type="button" className="link-btn link-btn--del" onClick={() => store.removeHistory(x.id)}>
                        削除
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <button type="button" className="link-btn link-btn--del" onClick={store.clearHistory}>
                履歴をすべて削除
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}

function DataDeletionSection() {
  const store = useMemberStore();
  const [confirming, setConfirming] = useState(false);
  if (!store.consent) return null;
  return (
    <section className="paper my-card" aria-labelledby="h-data">
      <h2 id="h-data">保存したデータの削除</h2>
      <p>
        {store.backend === "cloud" ? "会員アカウントに保存した" : "この端末に保存した"}、お気に入りの人と鑑定履歴をすべて削除し、保存への同意をやめます。
        {store.backend === "cloud" && "（ログインと会員登録はそのまま残ります）"}
      </p>
      {confirming ? (
        <div className="del-zone">
          <p className="pw-state pw-state--warn">お気に入りの人と鑑定履歴がすべて消え、元に戻せません。</p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                store.setConsent(false);
                setConfirming(false);
              }}
            >
              削除する
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirming(false)}>
              やめる
            </button>
          </div>
        </div>
      ) : (
        <div className="del-zone">
          <button type="button" className="btn btn--ghost btn--block" onClick={() => setConfirming(true)}>
            すべて削除する
          </button>
        </div>
      )}
    </section>
  );
}

export function MyPageContent() {
  const shop = useShop();

  if (shop.ready && shop.mode === "hidden") {
    return <p className="paper empty-note">ただいま準備中です。</p>;
  }

  return (
    <div className="grid gap-7">
      <MemberCard shop={shop} />
      <AccountCard />
      <FavoritesSection shop={shop} />
      <HistorySection shop={shop} />
      <DataDeletionSection />
    </div>
  );
}
