"use client";

/**
 * 「この続きを読む」のお申し込み導線（会員ではない人向け）。
 * 元データ：js/premium/paywall.js（area / checkoutHtml / openCheckout）
 * 料金は月額プラン（わたしいろプレミアム）だけ。鑑定ごとの購入はない。
 */
import { useState } from "react";
import Link from "next/link";
import { CrownIcon } from "@/components/premium/CrownIcon";
import { memberConfig } from "@/lib/member/config";
import type { ShopState } from "@/lib/member/useShop";

export function PaywallCta({ title, contents, shop }: { title: string; contents: string[]; shop: ShopState }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [agree, setAgree] = useState(false);
  const stopped = shop.member.status === "past_due";
  const price = shop.yen(memberConfig.plan.price);
  const nextBilling = shop.jpDate(shop.addMonth(shop.todayStr()));

  return (
    <div className="prem-area">
      <div className="paywall">
        {shop.isDemo && <p className="demo-badge">運営者用デモ：通常版（プレミアム会員ではない人）の表示</p>}
        <div className="pw-blur" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="pw-body">
          <CrownIcon />
          <p className="pw-title">もっと深く、わたしを知りたい。</p>
          <p className="pw-sub">
            わたしのことも、あの人のことも、
            <br />
            ふたりのこれからも。
          </p>
          <p className="pw-lead">
            月額<b>{price}</b>で、
            <br />
            すべてのプレミアム鑑定が楽しめます。
          </p>
          <ul className="pw-points">
            {memberConfig.plan.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {contents.length > 0 && (
            <details className="fold pw-what">
              <summary>「{title}」でわかること</summary>
              <div className="fold__body">
                <ul className="pw-list">
                  {contents.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </details>
          )}

          {stopped ? (
            <p className="pw-state pw-state--warn">
              お支払いを確認できませんでした。
              <Link href="/mypage">マイページ</Link>でお支払い方法をご確認ください。
            </p>
          ) : shop.canJoin ? (
            checkoutOpen ? (
              <div className="paper co-card prem-frame" role="region" aria-label="お申し込み内容の確認">
                <p className="demo-badge">これはデモ画面です。実際のお支払いは発生しません。</p>
                <CrownIcon />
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
                  <div>
                    <dt>解約後</dt>
                    <dd>次回請求日の前日まで、プレミアム鑑定をご利用いただけます</dd>
                  </div>
                </dl>
                <p className="note-soft">会員期間中は、すべてのプレミアム鑑定を追加料金なしで、何度でもご利用いただけます。</p>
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
                      setCheckoutOpen(false);
                      setAgree(false);
                    }}
                  >
                    デモで申し込む
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={() => setCheckoutOpen(false)}>
                    やめる
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn btn--primary btn--block pw-buy" onClick={() => setCheckoutOpen(true)}>
                プレミアム鑑定を楽しむ
              </button>
            )
          ) : (
            <p className="pw-note">プレミアム会員の受付は、ただいま準備中です</p>
          )}
          {shop.mode === "paid" && shop.memberReady && !shop.memberError && shop.member.status === "guest" && (
            <p className="pw-note">
              プレミアム会員の方は、<Link href="/mypage#account">マイページでログイン</Link>すると続きを読めます。
            </p>
          )}

          <p className="pw-fine">
            {price}（税込）／月・毎月自動更新。解約はマイページからいつでもでき、解約後も次回請求日の前日までご利用いただけます。
            <Link href="/premium#plan">くわしく見る</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
