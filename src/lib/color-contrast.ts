/**
 * 背景色に対して読みやすい文字色（白か濃い色）を自動で選ぶ
 * 元データ：js/ui.js（luminance/contrast/textColorFor）
 */
function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const rgb = [0, 2, 4].map((i) => {
    const c = parseInt(h.substring(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function textColorFor(hex: string): string {
  const dark = "#2E2329";
  const light = "#FFFFFF";
  return contrast(hex, light) >= contrast(hex, dark) ? light : dark;
}
