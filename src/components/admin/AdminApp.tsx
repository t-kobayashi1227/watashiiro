"use client";

/**
 * わたしいろ 管理画面（表示のみ・試作）
 * 元データ：admin.html
 *
 * 今はまだ「表示だけ」。編集した内容を保存する仕組み（本番ではDB＋認証つきAPIが必要、
 * 設計メモ_有料化.md参照）は、まだ実装していない。入力欄はすべて disabled にしてあり、
 * 実際の設定ファイル（src/lib/config.ts・src/lib/member/config.ts・
 * src/data/compat-profiles.ts・src/data/number-details.ts・src/data/biorhythm-data.ts）の
 * 今の値をそのまま映す。
 *
 * 元のadmin.htmlは「このパソコンから開いたときだけ」動く作りだったが、今はローカルでも
 * 本番と同じ判定（ログイン＋管理者メールアドレスの確認）にそろえている。
 */
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { MemberStats } from "@/lib/admin/stats";
import { sendAdminPasswordReset, signInAdmin, signOutAdmin, signUpAdmin } from "@/lib/admin/login";
import { memberConfig } from "@/lib/member/config";
import { siteConfig } from "@/lib/config";
import type { CompatProfile } from "@/data/compat-profiles";
import type { BiorhythmPaidEntry } from "@/data/biorhythm-paid-data";
import { numberDetails } from "@/data/number-details";
import { numerologyData } from "@/data/numerology-data";
import { biorhythmData } from "@/data/biorhythm-data";
import type { NumerologyNumber } from "@/types/watashiiro";
import { NUMEROLOGY_NUMBERS } from "@/types/watashiiro";

/** 管理画面にだけ出す文章。開発サーバー以外では null（src/app/admin/page.tsx） */
export interface AdminTexts {
  compat: Record<NumerologyNumber, CompatProfile>;
  bioPaid: Record<NumerologyNumber, BiorhythmPaidEntry>;
}

function DevOnlyNote() {
  return card(<p className="text-[14.5px]">有料の文章と確認前の文章は、開発サーバー（npm run dev）で開いたときだけ表示します。</p>);
}

const TABS = [
  ["dash", "ダッシュボード"],
  ["publish", "公開・有料の設定"],
  ["menus", "プレミアム機能"],
  ["plan", "月額プラン"],
  ["texts", "鑑定文の確認"],
  ["compat", "相性の解釈"],
  ["save", "保存する"],
] as const;
type TabId = (typeof TABS)[number][0];

const COLORS: Partial<Record<NumerologyNumber, string>> = Object.fromEntries(numerologyData.map((d) => [d.number, d.color]));

/** admin.htmlの site-settings.js 相当（表示用。今はこのファイルには設定の保存場所がないので直書き） */
const MENUS = [
  { id: "kaisei-premium", title: "あの人の名字になったら？ 詳細鑑定", needsReview: false, where: "/kaisei" },
  { id: "biorhythm-9", title: "人生の9年間のバイオリズム詳細鑑定", needsReview: false, where: "/fortune" },
  { id: "monthly", title: "今月のわたし", needsReview: false, where: "/monthly" },
  { id: "aisho", title: "好きな人との相性徹底鑑定", needsReview: true, where: "/aisho" },
  { id: "fufu-aisho", title: "ふたりの結婚後の相性", needsReview: true, where: "/fufu" },
  { id: "favorites", title: "お気に入りの人の登録", needsReview: false, where: "/mypage#favorites" },
  { id: "history", title: "鑑定履歴の保存", needsReview: false, where: "/mypage#history" },
];

function card(children: React.ReactNode, className = "") {
  return <div className={`mb-3.5 rounded-2xl border border-[#E4D9D1] bg-white p-4.5 ${className}`}>{children}</div>;
}

function Badge({ tone, children }: { tone: "ok" | "warn" | "plain"; children: React.ReactNode }) {
  const toneClass = tone === "ok" ? "border-[#B9D6C2] bg-[#F1F8F3] text-[#2F6B45]" : tone === "warn" ? "border-[#E7CFA4] bg-[#FFF7E8] text-[#8A5A12]" : "border-[#E4D9D1] bg-[#FAF6F2] text-[#3F3532]";
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[12.5px] ${toneClass}`}>{children}</span>;
}

function Field({ label, children, help }: { label: string; children: React.ReactNode; help?: string }) {
  return (
    <div className="mb-2.5">
      <label className="mb-1 block text-sm font-bold text-[#3F3532]">{label}</label>
      {children}
      {help && <p className="mt-1 text-[13.5px] text-[#6E605A]">{help}</p>}
    </div>
  );
}

const inputClass = "w-full rounded-[10px] border border-[#CFC2B8] bg-white px-2.5 py-2 text-base text-[#3F3532] disabled:bg-[#FBF8F5] disabled:text-[#6E605A]";

/** value が undefined のときは「まだ出せない数字」として — を出す */
function Stat({ label, value, help }: { label: string; value?: number; help: string }) {
  const empty = value === undefined;
  return (
    <div className="rounded-2xl border border-[#E4D9D1] bg-white p-4.5 text-center">
      <small className="text-[13px] text-[#6E605A]">{label}</small>
      <b className={`block text-[26px] ${empty ? "text-[#B8ABA4]" : "text-[#3F3532]"}`}>{empty ? "—" : value.toLocaleString("ja-JP")}</b>
      <small className="text-[13px] text-[#6E605A]">{help}</small>
    </div>
  );
}

/** members.status の意味（supabase/migrations/20261229000000_members.sql） */
const STATUS_LABELS: [string, string][] = [
  ["registered", "登録だけ（無料で利用中）"],
  ["active", "プレミアム会員"],
  ["past_due", "お支払いを確認できていない"],
  ["canceled", "解約（期間が終わるまで利用できる）"],
  ["expired", "期間終了"],
];

/** 直近30日の登録・退会を、日ごとの細い棒で表す */
function Bars({ daily }: { daily: MemberStats["daily"] }) {
  const max = Math.max(1, ...daily.map((d) => Math.max(d.registered, d.deleted)));
  const px = (n: number) => (n === 0 ? 0 : Math.max(3, Math.round((n / max) * 64)));
  return (
    <>
      <div className="flex h-[76px] items-end gap-[3px] border-b border-[#E4D9D1]">
        {daily.map((d) => (
          <div key={d.date} className="flex flex-1 flex-col items-center justify-end gap-[2px]" title={`${d.date}　登録 ${d.registered}人・退会 ${d.deleted}人`}>
            <span className="w-full rounded-t-[2px] bg-[#CFC2B8]" style={{ height: px(d.deleted) }} />
            <span className="w-full rounded-t-[2px] bg-[#A0544F]" style={{ height: px(d.registered) }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex items-center justify-between text-[12.5px] text-[#6E605A]">
        <span>{daily[0]?.date ?? ""}</span>
        <span>
          <span className="mr-2.5"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-[2px] bg-[#A0544F] align-[-1px]" />登録</span>
          <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-[2px] bg-[#CFC2B8] align-[-1px]" />退会</span>
        </span>
        <span>{daily[daily.length - 1]?.date ?? ""}</span>
      </div>
    </>
  );
}

function StatsTable({ rows }: { rows: [string, number, string][] }) {
  return (
    <table className="mt-2 w-full text-[14.5px]">
      <tbody>
        {rows.map(([label, n, help]) => (
          <tr key={label} className="border-b border-[#F0E8E2] last:border-0">
            <td className="py-1.5">
              {label}
              {help && <small className="block text-[13px] text-[#6E605A]">{help}</small>}
            </td>
            <td className="py-1.5 text-right align-top tabular-nums">{n.toLocaleString("ja-JP")}人</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DashTab({ reviewed, stats, statsError }: { reviewed: number; stats: MemberStats | null; statsError: string }) {
  return (
    <div>
      <h2 className="mb-1.5 text-xl">ダッシュボード</h2>
      <p className="mb-4.5 text-[15px] text-[#6E605A]">いまのサイトの状態です。</p>
      {card(
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <span>プレミアム機能：</span>
            <b>{{ free: "すべて無料で公開", paid: "プレミアム会員限定", hidden: "プレミアム機能を表示しない" }[memberConfig.mode]}</b>
            <Badge tone="ok">課金なし</Badge>
            <Badge tone={memberConfig.environment === "production" ? "warn" : "ok"}>{memberConfig.environment === "production" ? "本番" : "試作・確認用"}</Badge>
          </div>
          <p className="mt-2 text-[13.5px] text-[#6E605A]">
            月額プラン：{memberConfig.plan.title}　{memberConfig.plan.price.toLocaleString("ja-JP")}円（税込）／月
          </p>
          <p className="mt-1 text-[13.5px] text-[#6E605A]">相性の解釈の確認：{reviewed}／11</p>
        </>,
      )}
      {statsError && card(<p className="text-[14.5px]">会員の人数を読み込めませんでした：{statsError}</p>, "border-[#E7CFA4] bg-[#FFF7E8]")}

      <h3 className="mb-2 mt-5 text-[17px]">会員の人数{stats && <small className="ml-2 text-[13px] font-normal text-[#6E605A]">{stats.today} 時点（日本時間）</small>}</h3>
      <div className="grid grid-cols-2 gap-3 nav:grid-cols-3">
        <Stat label="いまの会員数" value={stats?.membersNow} help="登録したまま残っている人数（退会した人を除く）" />
        <Stat label="新しい登録（今月）" value={stats?.newThisMonth} help="今月1日から今日までに登録した人数" />
        <Stat label="新しい登録（今日）" value={stats?.newToday} help="日本時間の今日に登録した人数" />
        <Stat label="新しい登録（直近7日）" value={stats?.new7days} help="きのうから数えて7日間に登録した人数" />
        <Stat label="退会（これまで）" value={stats?.deletedTotal} help={`退会した延べ人数（直近30日：${(stats?.deleted30days ?? 0).toLocaleString("ja-JP")}人）`} />
        <Stat label="のべ登録数" value={stats?.registeredTotal} help="これまでに登録した延べ人数（退会した人も含む）" />
      </div>

      {stats &&
        card(
          <>
            <b>会員の状態の内訳</b>
            <StatsTable rows={STATUS_LABELS.map(([key, label]) => [label, stats.byStatus[key] ?? 0, ""])} />
            <p className="mt-1.5 text-[13.5px] text-[#6E605A]">課金をつなぐまでは、登録した人は全員「登録だけ」になります。</p>
          </>,
          "mt-3.5",
        )}

      {stats &&
        card(
          <>
            <b>保存の同意と、使われ方</b>
            <StatsTable
              rows={[
                ["保存に同意している人", stats.consentActive, "お気に入りと鑑定履歴を、会員アカウントに保存できる状態の人数"],
                ["同意をやめた人", stats.consentWithdrawn, "やめた時点で、保存した内容はすべて消えています"],
                ["お気に入りを使っている人", stats.usingFavorites, ""],
                ["鑑定履歴が残っている人", stats.usingHistory, ""],
              ]}
            />
          </>,
        )}

      {stats &&
        stats.daily.length > 0 &&
        card(
          <>
            <b>直近30日の登録と退会</b>
            <div className="mt-2.5">
              <Bars daily={stats.daily} />
            </div>
          </>,
        )}

      <h3 className="mb-2 mt-5 text-[17px]">まだ出せない数字</h3>
      <div className="grid grid-cols-2 gap-3 nav:grid-cols-3">
        <Stat label="売上（今月）" help="決済会社とつないだあとに表示されます" />
        <Stat label="解約率（先月）" help="決済会社とつないだあとに表示されます" />
        <Stat label="アクセス数" help="アクセス解析（GA4など）を入れると表示できます" />
      </div>
    </div>
  );
}

function PublishTab() {
  return (
    <div>
      <h2 className="mb-1.5 text-xl">公開・有料の設定</h2>
      <p className="mb-4.5 text-[15px] text-[#6E605A]">今の設定を表示しています（表示のみ・まだここからは変更できません）。</p>
      {card(
        <div className="grid gap-2">
          {([
            ["hidden", "プレミアム機能を表示しない（一括OFF）", "無料の診断・図鑑・運勢だけのサイトになります。"],
            ["free", "すべて無料で公開", "課金を始める前の期間に。プレミアム鑑定も無料で読めます。"],
            ["paid", "プレミアム会員限定（一括ON）", "プレミアム鑑定の全文は、会員だけが読めます。会員かどうかは、サーバーが確認します。"],
          ] as const).map(([v, t, h]) => (
            <label key={v} className="flex items-start gap-2.5 rounded-xl border border-[#E4D9D1] p-3">
              <input type="radio" disabled checked={memberConfig.mode === v} readOnly className="mt-1 h-[18px] w-[18px]" />
              <span>
                <b className="block">{t}</b>
                <span className="text-[13.5px] text-[#6E605A]">{h}</span>
              </span>
            </label>
          ))}
        </div>,
      )}
      {card(
        <>
          <b>サイトの環境</b>
          <div className="mt-2 grid gap-2">
            {([
              ["preview", "試作・確認用", "#demo を付けると、通常版とプレミアム会員版をデモで切りかえて確認できます。"],
              ["production", "本番", "#demo を付けても何も変わりません。会員かどうかは、サーバーだけが判断します。"],
            ] as const).map(([v, t, h]) => (
              <label key={v} className="flex items-start gap-2.5 rounded-xl border border-[#E4D9D1] p-3">
                <input type="radio" disabled checked={memberConfig.environment === v} readOnly className="mt-1 h-[18px] w-[18px]" />
                <span>
                  <b className="block">{t}</b>
                  <span className="text-[13.5px] text-[#6E605A]">{h}</span>
                </span>
              </label>
            ))}
          </div>
          <label className="mt-2.5 flex items-center gap-2">
            <input type="checkbox" disabled checked={memberConfig.demoEnabled} readOnly /> 運営者用デモを使う
          </label>
        </>,
      )}
      {card(
        <>
          <b>独自の解釈の確認</b>
          <label className="mt-2 flex items-start gap-2">
            <input type="checkbox" disabled checked={siteConfig.showMonthlyTopics} readOnly className="mt-1" />
            <span>「今月のわたし」で、年の運勢の「恋愛・結婚」「お金・仕事」の文章を、月の運勢として使うことを確認しました</span>
          </label>
          <p className="mt-1 text-[13.5px] text-[#6E605A]">チェックするまで、「今月の恋愛運」「今月の仕事運・金運」は一般の人には表示されません（#demo では確認できます）。</p>
        </>,
      )}
    </div>
  );
}

function MenusTab({ reviewed }: { reviewed: number }) {
  return (
    <div>
      <h2 className="mb-1.5 text-xl">プレミアム機能</h2>
      <p className="mb-4.5 text-[15px] text-[#6E605A]">月額プランの会員が使える鑑定・機能です（表示のみ）。</p>
      {MENUS.map((m) => {
        const open = !m.needsReview || reviewed === 11;
        return card(
          <div key={m.id}>
            <div className="flex flex-wrap items-center gap-2">
              <b className="text-[17px]">{m.title}</b>
              <Badge tone="ok">中身：完成</Badge>
              <Badge tone={open ? "ok" : "warn"}>{open ? "公開" : "準備中（非公開）"}</Badge>
              {m.needsReview && <Badge tone={reviewed === 11 ? "ok" : "warn"}>相性の解釈の確認：{reviewed}／11</Badge>}
            </div>
            {m.needsReview && <p className="mt-1.5 text-[13.5px] text-[#6E605A]">わたしいろ独自の解釈を使っています。「相性の解釈」タブで11個すべてを確認済みにすると、サイトに表示されます。</p>}
            <p className="mt-1.5 text-[13.5px] text-[#6E605A]">ページ：{m.where}</p>
          </div>,
        );
      })}
    </div>
  );
}

function PlanTab() {
  const p = memberConfig.plan;
  return (
    <div>
      <h2 className="mb-1.5 text-xl">月額プラン</h2>
      <p className="mb-4.5 text-[15px] text-[#6E605A]">料金はこのプランひとつだけです（表示のみ）。</p>
      {card(
        <>
          <div className="grid gap-2.5 nav:grid-cols-2">
            <Field label="プラン名">
              <input type="text" disabled value={p.title} readOnly className={inputClass} />
            </Field>
            <Field label="月額料金（円・税込）">
              <input type="number" disabled value={p.price} readOnly className={inputClass} />
            </Field>
          </div>
          <Field label="プランの特長">
            <ul className="list-disc space-y-1 pl-[1.2em] text-[15px]">
              {p.points.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Field>
        </>,
      )}
    </div>
  );
}

const DFIELDS: [string, string][] = [
  ["type", "タイプ名"],
  ["message", "色からのメッセージ"],
  ["meaning", "ナンバーの意味"],
  ["essence", "本質（くわしい性格）"],
  ["work", "仕事の向き・不向き"],
  ["plus", "かがやく面"],
  ["minus", "かげになりやすい面"],
  ["good", "長所"],
  ["weak", "気をつけたいところ"],
  ["careers", "向いている職業の例"],
  ["aroma", "ラッキーアロマ"],
  ["stone", "パワーストーン"],
];
const BFIELDS: [string, string][] = [
  ["catch", "ひとことで"],
  ["summary", "全体の流れ"],
  ["love", "恋愛・結婚"],
  ["work", "仕事・お金"],
  ["health", "健康・その他"],
];

function TextsTab({ bioPaid }: { bioPaid: AdminTexts["bioPaid"] | null }) {
  const [kind, setKind] = useState<"d" | "b">("d");
  const [n, setN] = useState<NumerologyNumber>(1);
  const detail = numberDetails[n];
  const bio = biorhythmData.find((b) => b.number === n);
  const fields = kind === "d" ? DFIELDS : BFIELDS.filter(([k]) => bioPaid || k === "catch" || k === "summary");
  const obj = (kind === "d" ? detail : { ...bio, ...bioPaid?.[n] }) as unknown as Record<string, unknown>;
  return (
    <div>
      <h2 className="mb-1.5 text-xl">鑑定文の確認</h2>
      <p className="mb-4.5 text-[15px] text-[#6E605A]">診断結果や図鑑に表示される文章を確認できます（表示のみ）。</p>
      <div className="mb-3.5 grid gap-2.5 nav:grid-cols-2">
        <Field label="直したい文章">
          <select value={kind} onChange={(e) => setKind(e.target.value as "d" | "b")} className={inputClass}>
            <option value="d">数字ごとの説明（診断結果・数字図鑑）</option>
            <option value="b">運勢（バイオリズム）の文章</option>
          </select>
        </Field>
        <Field label="数字">
          <select value={n} onChange={(e) => setN(Number(e.target.value) as NumerologyNumber)} className={inputClass}>
            {NUMEROLOGY_NUMBERS.map((num) => (
              <option key={num} value={num}>
                {num}
                {COLORS[num] ? `（${COLORS[num]}）` : ""}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {kind === "b" && !bioPaid && <DevOnlyNote />}
      {card(
        <div className="grid gap-2.5">
          {kind === "b" && bio && (
            <p className="text-[13.5px] text-[#6E605A]">
              キーワード：<b>{bio.keyword}</b>（{bio.flow}・{bio.season}）
            </p>
          )}
          {fields.map(([k, t]) => {
            const v = obj[k];
            const text = Array.isArray(v) ? v.join("\n") : String(v ?? "");
            return (
              <Field key={k} label={t}>
                <textarea disabled value={text} readOnly className={`${inputClass} min-h-[80px] leading-[1.7]`} />
              </Field>
            );
          })}
        </div>,
      )}
    </div>
  );
}

const PFIELDS: [string, string][] = [
  ["charm", "人を惹きつけるところ"],
  ["values", "大切にしている価値観"],
  ["love", "愛情表現"],
  ["clash", "すれ違いやすい場面"],
  ["reconcile", "仲直りのヒント"],
  ["approach", "距離の縮め方"],
  ["home", "家庭での持ち味"],
  ["support", "相手を支えられること"],
  ["need", "いちばん求めているもの"],
];

function CompatTab({ compat, reviewed }: { compat: AdminTexts["compat"]; reviewed: number }) {
  const [n, setN] = useState<NumerologyNumber>(1);
  const o = compat[n];
  return (
    <div>
      <h2 className="mb-1.5 text-xl">相性の解釈</h2>
      <p className="mb-4.5 text-[15px] text-[#6E605A]">相性鑑定で使う「わたしいろ独自の解釈」です（表示のみ）。左の「もとにした事実」と見比べて確認してください。</p>
      {card(
        <div className="flex flex-wrap items-center gap-2.5">
          <b>
            確認済み：{reviewed}／11
          </b>
          <span className="text-[13.5px] text-[#6E605A]">サイトで見るときは、URLの最後に #demo（または ?demo=1）を付けてください。</span>
        </div>,
      )}
      <div className="mb-3.5">
        <Field label="数字">
          <select value={n} onChange={(e) => setN(Number(e.target.value) as NumerologyNumber)} className={inputClass}>
            {NUMEROLOGY_NUMBERS.map((num) => (
              <option key={num} value={num}>
                {num}
                {COLORS[num] ? `（${COLORS[num]}）` : ""}
                {compat[num].reviewed ? " ✓" : ""}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {card(
        <>
          <label className="mb-1 block text-sm font-bold">もとにした事実</label>
          <p className="text-[14.5px] text-[#6E605A]">{o.basis}</p>
        </>,
      )}
      {card(
        <div className="grid gap-2.5">
          <div className="grid gap-2.5 nav:grid-cols-2">
            <Field label="ペース">
              <input type="text" disabled readOnly value={{ fast: "すばやい", steady: "じっくり", mypace: "マイペース" }[o.interp.tempo]} className={inputClass} />
            </Field>
            <Field label="大切にする方向">
              <input
                type="text"
                disabled
                readOnly
                value={{ goal: "目標や夢", people: "人とのつながり", fun: "楽しさや新しさ", stable: "安定", inner: "心の内側" }[o.interp.focus]}
                className={inputClass}
              />
            </Field>
          </div>
          {PFIELDS.map(([k, t]) => (
            <Field key={k} label={t}>
              <textarea disabled readOnly value={(o.interp as unknown as Record<string, string>)[k]} className={`${inputClass} min-h-[70px]`} />
            </Field>
          ))}
          <label className="flex items-center gap-2 rounded-xl border border-[#E4D9D1] p-3">
            <input type="checkbox" disabled checked={o.reviewed} readOnly className="h-5 w-5" />
            <b>この数字の解釈を確認しました（確認済み）</b>
          </label>
        </div>,
      )}
    </div>
  );
}

function SaveTab() {
  return (
    <div>
      <h2 className="mb-1.5 text-xl">保存する</h2>
      <p className="mb-4.5 text-[15px] text-[#6E605A]">この画面はまだ「表示専用」です。保存・編集の機能は実装していません。</p>
      {card(
        <>
          <b>設定を変えたいときは</b>
          <p className="mt-1.5 text-[13.5px] text-[#6E605A]">今は、次のファイルを直接編集してください。保存後、開発サーバーを再読み込みすると反映されます。</p>
          <ul className="mt-2 list-disc space-y-1 pl-[1.2em] text-[14.5px]">
            <li>
              <code>src/lib/member/config.ts</code> ― 公開モード・月額プラン
            </li>
            <li>
              <code>src/lib/config.ts</code> ― 独自解釈の確認フラグ
            </li>
            <li>
              <code>src/data/compat-profiles.ts</code> ― 相性の解釈・確認済みフラグ
            </li>
            <li>
              <code>src/data/number-details.ts</code>・<code>src/data/biorhythm-data.ts</code>・<code>src/data/biorhythm-paid-data.ts</code> ― 鑑定文
            </li>
          </ul>
        </>,
      )}
      {card(
        <>
          <b>本番で編集・保存できるようにするには</b>
          <p className="mt-1.5 text-[13.5px] text-[#6E605A]">
            設定をデータベースに移し、ログインつきの管理用APIを用意する必要があります（設計メモ_有料化.md 3-6）。今回のフェーズでは実装していません。
          </p>
        </>,
      )}
    </div>
  );
}

/** 管理画面専用のログイン（メールアドレス＋パスワード）。成功したら onSignedIn を呼ぶ */
type AdminAuthMode = "login" | "signup" | "reset";

/** ログイン／新規登録のタブ（reset 画面では出さない） */
function AuthTabs({ mode, onSwitch }: { mode: "login" | "signup"; onSwitch: (next: "login" | "signup") => void }) {
  return (
    <div className="mb-3.5 grid grid-cols-2 gap-1.5 rounded-full border border-[#E4D9D1] bg-[#FBF8F5] p-1" role="tablist" aria-label="ログイン・新規登録の切りかえ">
      {(
        [
          ["login", "ログイン"],
          ["signup", "新規登録"],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          onClick={() => onSwitch(id)}
          aria-selected={mode === id}
          className={`min-h-9 rounded-full border-0 text-sm font-bold ${mode === id ? "bg-[#A0544F] text-white" : "bg-transparent text-[#6E605A]"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function AdminLoginForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [mode, setMode] = useState<AdminAuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [signupSent, setSignupSent] = useState(false);

  function switchMode(next: AdminAuthMode) {
    setMode(next);
    setMessage(null);
    setResetSent(false);
    setSignupSent(false);
    setConfirmPassword("");
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await signInAdmin(email, password);
    setBusy(false);
    if (res.ok) onSignedIn();
    else setMessage(res.message);
  }

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage("入力したパスワードが一致しません。");
      return;
    }
    setBusy(true);
    setMessage(null);
    const res = await signUpAdmin(email, password);
    setBusy(false);
    if (!res.ok) {
      setMessage(res.message);
    } else if (res.confirmed) {
      /* メール確認が不要な設定なら、登録と同時にログインずみになっている */
      onSignedIn();
    } else {
      setSignupSent(true);
    }
  }

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await sendAdminPasswordReset(email);
    setBusy(false);
    if (res.ok) setResetSent(true);
    else setMessage(res.message);
  }

  if (mode === "reset") {
    if (resetSent) {
      return (
        <div className="mt-3.5">
          <p className="text-[15px] text-[#6E605A]">
            <b>{email.trim()}</b> に、パスワード再設定用のメールを送りました。メールの中のリンクを、このブラウザで開いてください。
          </p>
          <button type="button" className="link-btn mt-2.5" onClick={() => switchMode("login")}>
            ログインにもどる
          </button>
        </div>
      );
    }
    return (
      <form onSubmit={handleReset} noValidate className="mt-3.5 grid gap-3">
        <Field label="メールアドレス" help="登録してあるメールアドレスに、パスワードを決めなおすためのリンクを送ります。まだパスワードを設定していない（メールのリンクだけで入ったことがある）場合も、ここから初めて設定できます。">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            className={inputClass}
          />
        </Field>
        {message && (
          <p className="text-[14px] text-[#8e3b3b]" role="alert">
            {message}
          </p>
        )}
        <button
          type="submit"
          className="min-h-11 rounded-full border border-[#A0544F] bg-[#A0544F] px-4 py-2 text-sm text-white disabled:opacity-60"
          disabled={busy || email.trim() === ""}
        >
          {busy ? "送信しています…" : "再設定メールを送る"}
        </button>
        <button type="button" className="link-btn justify-self-start" onClick={() => switchMode("login")}>
          ログインにもどる
        </button>
      </form>
    );
  }

  if (mode === "signup") {
    if (signupSent) {
      return (
        <div className="mt-3.5">
          <AuthTabs mode="signup" onSwitch={switchMode} />
          <p className="text-[15px] text-[#6E605A]">
            <b>{email.trim()}</b> に確認のメールを送りました。メールの中のリンクをこのブラウザで開くと、そのまま管理画面にログインします。
          </p>
        </div>
      );
    }
    return (
      <div className="mt-3.5">
        <AuthTabs mode="signup" onSwitch={switchMode} />
        <form onSubmit={handleSignup} noValidate className="grid gap-3">
          <p className="text-[15px] text-[#6E605A]">
            ここで作れるのはログイン用のアカウントだけです。管理画面を見られるのは、.env.local の ADMIN_EMAILS に登録したメールアドレスだけです。
          </p>
          <Field label="メールアドレス">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              inputMode="email"
              required
              maxLength={254}
              className={inputClass}
            />
          </Field>
          <Field label="パスワード（8文字以上）">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              className={inputClass}
            />
          </Field>
          <Field label="パスワード（確認）">
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              className={inputClass}
            />
          </Field>
          {message && (
            <p className="text-[14px] text-[#8e3b3b]" role="alert">
              {message}
            </p>
          )}
          <button
            type="submit"
            className="min-h-11 rounded-full border border-[#A0544F] bg-[#A0544F] px-4 py-2 text-sm text-white disabled:opacity-60"
            disabled={busy || email.trim() === "" || password === "" || confirmPassword === ""}
          >
            {busy ? "登録しています…" : "登録する"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mt-3.5">
      <AuthTabs mode="login" onSwitch={switchMode} />
      <form onSubmit={handleLogin} noValidate className="grid gap-3">
        <Field label="メールアドレス">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            className={inputClass}
          />
        </Field>
        <Field label="パスワード">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </Field>
        {message && (
          <p className="text-[14px] text-[#8e3b3b]" role="alert">
            {message}
          </p>
        )}
        <button
          type="submit"
          className="min-h-11 rounded-full border border-[#A0544F] bg-[#A0544F] px-4 py-2 text-sm text-white disabled:opacity-60"
          disabled={busy || email.trim() === "" || password === ""}
        >
          {busy ? "確認しています…" : "ログイン"}
        </button>
        <button type="button" className="link-btn justify-self-start" onClick={() => switchMode("reset")}>
          パスワードを忘れた場合
        </button>
      </form>
    </div>
  );
}

export function AdminApp({ reviewed, texts }: { reviewed: number; texts: AdminTexts | null }) {
  const [access, setAccess] = useState<"checking" | "blocked" | "ok">("checking");
  const [tab, setTab] = useState<TabId>("dash");
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [statsError, setStatsError] = useState("");
  /* /api/admin/stats が返した状態コード。ブロック画面で「ログインが要る」のか
     「ログインはしているが管理者ではない」のかを区別するために覚えておく */
  const [statsStatus, setStatsStatus] = useState<number | null>(null);
  /* /api/admin/stats にログイン中として認められたか */
  const [authenticated, setAuthenticated] = useState(false);

  /* 中身を出すのは、管理者としてログインしているときだけ（ローカルも本番も同じ判定）。
     管理者かどうかを決めるのはサーバー（/api/admin/stats）で、ブラウザ側では判断しない。
     ログイン後にもう一度呼べるよう、関数にしておく */
  const checkAccess = useCallback(async () => {
    setAccess("checking");
    let allowed = false;
    let status: number | null = null;
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      status = res.status;
      const body: unknown = await res.json().catch(() => null);
      if (res.ok) {
        setStats(body as MemberStats);
        setStatsError("");
        allowed = true;
        setAuthenticated(true);
      } else {
        setAuthenticated(false);
        const message = (body as { error?: unknown } | null)?.error;
        setStatsError(typeof message === "string" ? message : "会員の人数を読み込めませんでした。");
      }
    } catch {
      setStatsError("サーバーにつながりませんでした。");
      setAuthenticated(false);
    }
    setStatsStatus(status);
    setAccess(allowed ? "ok" : "blocked");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- checkAccess はログイン後にも呼び直す必要があるため、関数に出している
    void checkAccess();
  }, [checkAccess]);

  if (access === "checking") {
    return <p className="mx-auto my-20 max-w-[560px] px-4 text-center text-[15px] text-[#6E605A]">確認しています…</p>;
  }

  if (access !== "ok") {
    /* 403：ログインはしているが、そのメールアドレスは管理者ではない */
    if (statsStatus === 403) {
      return (
        <div className="mx-auto my-20 max-w-[480px] rounded-2xl border border-[#E4D9D1] bg-white p-6">
          <h1 className="mb-2 text-lg font-bold">このページは使えません</h1>
          <p className="text-[15px] text-[#6E605A]">{statsError || "このアカウントでは管理画面を使えません。"}</p>
          <button
            type="button"
            className="link-btn mt-2.5"
            onClick={async () => {
              await signOutAdmin();
              void checkAccess();
            }}
          >
            ログアウトして、別のアカウントでログインしなおす
          </button>
        </div>
      );
    }
    /* 503・500・通信エラーなど：ログインしても解決しない（設定や接続の問題） */
    if (statsStatus !== 401 && statsStatus !== null) {
      return (
        <div className="mx-auto my-20 max-w-[480px] rounded-2xl border border-[#E4D9D1] bg-white p-6">
          <h1 className="mb-2 text-lg font-bold">このページは使えません</h1>
          <p className="text-[15px] text-[#6E605A]">{statsError || "ただいま管理画面を開けません。"}</p>
        </div>
      );
    }
    /* 401・通信エラー：ログインしていない → ログイン画面を出す */
    return (
      <div className="mx-auto my-20 max-w-[480px] rounded-2xl border border-[#E4D9D1] bg-white p-6">
        <h1 className="mb-2 text-lg font-bold">管理者ログイン</h1>
        <p className="text-[15px] text-[#6E605A]">運営者として登録したメールアドレスとパスワードでログインしてください。</p>
        {statsError && statsStatus === null && (
          <p className="mt-2 text-[14px] text-[#8e3b3b]" role="alert">
            {statsError}
          </p>
        )}
        <AdminLoginForm onSignedIn={() => void checkAccess()} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF8F5] text-[#3F3532]">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E4D9D1] bg-white px-5 py-3.5">
        <h1 className="m-0 text-[19px]">わたしいろ 管理画面</h1>
        <div className="flex flex-wrap items-center gap-1.5">
          <nav className="flex flex-wrap gap-1.5">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`min-h-10 rounded-full border px-3.5 py-2 text-sm ${tab === id ? "border-[#A0544F] bg-[#A0544F] text-white" : "border-[#E4D9D1] bg-white text-[#3F3532]"}`}
              >
                {label}
              </button>
            ))}
          </nav>
          {authenticated && (
            <button
              type="button"
              onClick={async () => {
                await signOutAdmin();
                void checkAccess();
              }}
              className="min-h-10 rounded-full border border-[#E4D9D1] bg-white px-3.5 py-2 text-sm text-[#3F3532]"
            >
              ログアウト
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-[980px] px-4 py-5.5 pb-20">
        <p className="mb-3.5 rounded-xl border border-[#E7CFA4] bg-[#FFF7E8] px-3.5 py-3 text-[14.5px]">
          設定はまだここからは変えられません（表示のみ）。ダッシュボードの人数は、データベースの本当の数字です。
        </p>
        {tab === "dash" && <DashTab reviewed={reviewed} stats={stats} statsError={statsError} />}
        {tab === "publish" && <PublishTab />}
        {tab === "menus" && <MenusTab reviewed={reviewed} />}
        {tab === "plan" && <PlanTab />}
        {tab === "texts" && <TextsTab bioPaid={texts?.bioPaid ?? null} />}
        {tab === "compat" && (texts ? <CompatTab compat={texts.compat} reviewed={reviewed} /> : <DevOnlyNote />)}
        {tab === "save" && <SaveTab />}
      </main>
    </div>
  );
}
