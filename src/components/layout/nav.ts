/**
 * サイト共通メニュー。
 * 元データ：js/layout.js（NAV配列）。並び順も元の配列に合わせている。
 *
 * マイページ（/mypage）はページ自体はあるが、通常は会員登録なしで使えるサイトのため
 * 主要ナビには出さず、会員カード等からの導線だけにしている。
 *
 * 好きな人との相性（/aisho）・結婚後の相性（/fufu）はページとしては実装済みだが、
 * 独自解釈データ（src/data/compat-profiles.ts）がまだ運営者の確認前（reviewed:false）のため、
 * 主要ナビには出さない。URLの最後に #demo を付けたときだけ見られる（運営者用デモ）。
 * 確認が済んだら、このNAVにも追加する。詳細：運営者向け_確認事項.md 3-2
 */
export interface NavItem {
  href: string;
  label: string;
  page: string;
  footerOnlyWide?: boolean;
}

export const NAV: NavItem[] = [
  { href: "/", label: "トップ", page: "top" },
  { href: "/diagnosis", label: "総合診断", page: "diagnosis" },
  { href: "/birthday", label: "誕生日だけで診断", page: "birthday" },
  { href: "/fortune", label: "運勢・バイオリズム", page: "fortune" },
  { href: "/kaisei", label: "あの人の名字になったら？", page: "kaisei" },
  { href: "/monthly", label: "今月のわたし", page: "monthly" },
  { href: "/premium", label: "プレミアム", page: "premium" },
  { href: "/numbers", label: "数字図鑑", page: "numbers" },
  { href: "/colors", label: "色図鑑", page: "colors" },
  { href: "/about", label: "このサイトについて", page: "about", footerOnlyWide: true },
  { href: "/privacy", label: "プライバシー", page: "privacy", footerOnlyWide: true },
];
