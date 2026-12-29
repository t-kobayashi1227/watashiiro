"use client";

/** ブラウザ用の Supabase クライアント（1つだけ作って使い回す）。未設定なら null */
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfigured, supabasePublishableKey, supabaseUrl } from "./env";

let client: SupabaseClient | null = null;

export function getBrowserSupabase(): SupabaseClient | null {
  if (typeof window === "undefined" || !supabaseConfigured()) return null;
  client ??= createBrowserClient(supabaseUrl, supabasePublishableKey);
  return client;
}
