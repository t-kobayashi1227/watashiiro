import Link from "next/link";
import { Fold } from "@/components/ui/Fold";
import { Tags } from "@/components/ui/Tags";
import { Chara } from "@/components/ui/Chara";
import { colorTips } from "@/lib/content";
import type { FreeResult } from "@/types/watashiiro";

/**
 * 説明の本文（結果カード・数字図鑑で共通）。
 * 元データ：js/ui.js（detailList）
 */
export function DetailList({ free }: { free: FreeResult }) {
  if (!free.essence) {
    return (
      <dl className="mt-3.5 grid gap-3">
        <div className="grid grid-cols-[5.2em_1fr] gap-2.5">
          <dt className="pt-0.5 text-sm font-bold text-accent-strong">基本性格</dt>
          <dd className="m-0">{free.summary ?? <span className="text-[15px] text-[#9A8A92]">準備中です</span>}</dd>
        </div>
        <div className="grid grid-cols-[5.2em_1fr] gap-2.5">
          <dt className="pt-0.5 text-sm font-bold text-accent-strong">強み</dt>
          <dd className="m-0">{free.strength ?? <span className="text-[15px] text-[#9A8A92]">準備中です</span>}</dd>
        </div>
        <div className="grid grid-cols-[5.2em_1fr] gap-2.5">
          <dt className="pt-0.5 text-sm font-bold text-accent-strong">注意点</dt>
          <dd className="m-0">{free.caution ?? <span className="text-[15px] text-[#9A8A92]">準備中です</span>}</dd>
        </div>
        {free.careers && (
          <div className="grid grid-cols-[5.2em_1fr] gap-2.5">
            <dt className="pt-0.5 text-sm font-bold text-accent-strong">適職</dt>
            <dd className="m-0">
              <Tags items={free.careers} variant="job" />
            </dd>
          </div>
        )}
      </dl>
    );
  }

  return (
    <div className="mt-3.5">
      {free.message && <Chara number={free.number} bubble={<p className="m-0">{free.message}</p>} />}
      {(free.plus || free.minus) && (
        <div className="my-4 grid gap-2.5 nav:grid-cols-2">
          {free.plus && (
            <div>
              <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-accent-strong">かがやく面</p>
              <Tags items={free.plus} variant="plus" />
            </div>
          )}
          {free.minus && (
            <div>
              <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-accent-strong">かげになりやすい面</p>
              <Tags items={free.minus} variant="minus" />
            </div>
          )}
        </div>
      )}

      <Fold title="本質（くわしい性格）を読む">
        {free.essence.split(/\n\s*\n/).map((p, i) => (
          <p key={i} className="mb-2.5 text-[16px] leading-[2]">
            {p}
          </p>
        ))}
      </Fold>

      {(free.good || free.weak) && (
        <Fold title="長所と、気をつけたいところ">
          <div className="grid gap-3 nav:grid-cols-2">
            {free.good && (
              <div>
                <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-accent-strong">長所</p>
                <ul className="m-0 list-disc pl-[1.1em] marker:text-accent">
                  {free.good.map((t, i) => (
                    <li key={i} className="mb-1">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {free.weak && (
              <div>
                <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-accent-strong">気をつけたいところ</p>
                <ul className="m-0 list-disc pl-[1.1em] marker:text-[#B8A79F]">
                  {free.weak.map((t, i) => (
                    <li key={i} className="mb-1">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Fold>
      )}

      {(free.work || free.careers) && (
        <Fold title="仕事と、向いている職業">
          {free.work && <p>{free.work}</p>}
          {free.careers && (
            <>
              <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-accent-strong">向いている職業の例</p>
              <Tags items={free.careers} variant="job" />
            </>
          )}
        </Fold>
      )}

      {free.meaning && <Fold title={`ナンバー${free.number}って、どんな数字？`}>{free.meaning}</Fold>}

      {(free.aroma || free.stone) && (
        <Fold title="ラッキーアイテムと、色のとり入れ方">
          <dl className="mb-2.5 grid gap-1.5">
            <div className="grid grid-cols-[8em_1fr]">
              <dt className="text-[13px] text-text-soft">ラッキーカラー</dt>
              <dd className="m-0 font-bold">{free.color}</dd>
            </div>
            {free.aroma && (
              <div className="grid grid-cols-[8em_1fr]">
                <dt className="text-[13px] text-text-soft">ラッキーアロマ</dt>
                <dd className="m-0 font-bold">{free.aroma}</dd>
              </div>
            )}
            {free.stone && (
              <div className="grid grid-cols-[8em_1fr]">
                <dt className="text-[13px] text-text-soft">パワーストーン</dt>
                <dd className="m-0 font-bold">{free.stone}</dd>
              </div>
            )}
          </dl>
          {colorTips && <p>{colorTips}</p>}
          <p className="mt-3.5 text-right text-sm">
            <Link href={`/colors#c-${encodeURIComponent(free.color)}`} className="inline-flex min-h-11 items-center">
              色図鑑で「{free.color}」を見る
            </Link>
          </p>
        </Fold>
      )}
    </div>
  );
}
