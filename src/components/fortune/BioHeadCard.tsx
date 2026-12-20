import { Chara } from "@/components/ui/Chara";
import { DraftBadge } from "@/components/ui/NumBadge";
import type { BioResult } from "@/types/watashiiro";

function flowMark(flow: string): string {
  return flow.indexOf("上昇") === 0 ? "↗" : flow.indexOf("中庸") === 0 ? "→" : "↘";
}

/**
 * バイオリズムの見出しカード（年・日・社会・サイクル詳細で共通）。
 * 元データ：js/page-fortune.js（headCard）／js/page-monthly.js（dayCard）
 */
export function BioHeadCard({ bio, label, unit = "時期", showSeason = true }: { bio: BioResult; label: string; unit?: string; showSeason?: boolean }) {
  return (
    <>
      <div className="bio-head">
        <span className="bio-drop bio-drop--lg" style={{ backgroundColor: bio.hex }}>
          {bio.number}
        </span>
        <div>
          <p className="bio-label">{label}</p>
          <p className="bio-keyword">「{bio.keyword}」の{unit}</p>
          <p className="bio-meta">
            <span className="flow">
              <span aria-hidden="true">{flowMark(bio.flow)}</span>
              {bio.flow}
            </span>
            {showSeason && <span className="season">{bio.season}</span>}
          </p>
          <DraftBadge isDraft={bio.isDraft} />
        </div>
      </div>
      {bio.catch && <Chara number={bio.number} small bubble={<p>{bio.catch}</p>} />}
    </>
  );
}

export function MasterNote({ n }: { n: number }) {
  if (n === 11) return <p className="master-note">11は、9年の流れでは「2：支える」の年にあたる特別な数字です。</p>;
  if (n === 22) return <p className="master-note">22は、9年の流れでは「4：忍耐」の年にあたる特別な数字です。</p>;
  return null;
}
