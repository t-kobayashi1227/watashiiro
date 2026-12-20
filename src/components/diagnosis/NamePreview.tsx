/**
 * 入力中のローマ字を大きく表示して、本人が表記を確認できるようにする。
 * 元データ：js/page-diagnosis.js（updatePreview/toPreview）
 */
function toPreview(v: string): string {
  let s = v || "";
  if (s.normalize) s = s.normalize("NFKC");
  return s.trim().toUpperCase();
}

export function NamePreview({ surname, given }: { surname: string; given: string }) {
  const s = toPreview(surname);
  const g = toPreview(given);
  const isEmpty = !(s || g);
  return (
    <p
      className={`mt-3.5 rounded-xl border border-dashed border-[rgba(140,122,114,0.5)] bg-[#FFF7F4] p-3.5 text-center font-head break-all ${
        isEmpty ? "text-sm font-normal tracking-[0.03em] text-text-soft" : "text-[22px] font-bold tracking-[0.14em] text-text"
      }`}
      style={{ borderRadius: "16px 20px 15px 21px" }}
      aria-live="polite"
    >
      {isEmpty ? "ここに入力した表記が表示されます" : `${s || "＿＿"} ${g || "＿＿"}`}
    </p>
  );
}
