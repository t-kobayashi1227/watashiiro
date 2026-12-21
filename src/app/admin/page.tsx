import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";
import { biorhythmPaidData } from "@/data/biorhythm-paid-data";
import { compatProfiles } from "@/data/compat-profiles";

export const metadata: Metadata = {
  title: "管理画面｜わたしいろ",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  /* 画面に渡した文章はブラウザから読めるので、有料・確認前の文章は開発サーバーのときだけ渡す */
  const texts = process.env.NODE_ENV === "development" ? { compat: compatProfiles, bioPaid: biorhythmPaidData } : null;
  return <AdminApp reviewed={Object.values(compatProfiles).filter((p) => p.reviewed).length} texts={texts} />;
}
