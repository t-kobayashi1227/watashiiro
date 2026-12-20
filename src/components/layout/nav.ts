/**
 * サイト共通メニュー。
 * 元データ：js/layout.js（NAV配列）。並び順も元の配列に合わせている。
 * aisho（好きな人との相性）・fufu-aisho（結婚後の相性）・mypage は、元サイトの
 * data/site-settings.js の既定値（status:"draft" または ready:false）でも非表示のため、
 * 今回も掲載しない（存在しないページへのリンクを避ける）。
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
