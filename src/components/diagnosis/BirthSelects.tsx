"use client";

/**
 * 生年月日の選択肢（年・月・日）。
 * 元データ：js/ui.js（fillBirthSelects）
 */
const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: thisYear - 1900 + 1 }, (_, i) => thisYear - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const selectClass =
  "min-h-[52px] w-full appearance-none border border-[rgba(140,122,114,0.55)] bg-bg px-3.5 py-2.5 text-lg text-text focus:border-pencil focus:bg-white focus:shadow-[0_0_0_3px_var(--color-berry-milk)] focus:outline-none";
const selectStyle = { borderRadius: "14px 17px 13px 16px / 16px 13px 17px 14px" };

export function BirthSelects({
  year,
  month,
  day,
  onChange,
  invalid,
}: {
  year: string;
  month: string;
  day: string;
  onChange: (field: "year" | "month" | "day", value: string) => void;
  invalid?: boolean;
}) {
  const style = invalid ? { ...selectStyle, borderColor: "#C46B6B", backgroundColor: "#FFF6F4" } : selectStyle;
  return (
    <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2.5">
      <label>
        <span className="visually-hidden">年</span>
        <select name="year" autoComplete="bday-year" value={year} onChange={(e) => onChange("year", e.target.value)} className={selectClass} style={style}>
          <option value="">年</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="visually-hidden">月</span>
        <select name="month" autoComplete="bday-month" value={month} onChange={(e) => onChange("month", e.target.value)} className={selectClass} style={style}>
          <option value="">月</option>
          {MONTHS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="visually-hidden">日</span>
        <select name="day" autoComplete="bday-day" value={day} onChange={(e) => onChange("day", e.target.value)} className={selectClass} style={style}>
          <option value="">日</option>
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
