import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config";

let supabaseClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;

  if (config.isSupabaseConfigured && config.supabaseUrl && config.supabaseServiceRoleKey) {
    try {
      supabaseClient = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
      return supabaseClient;
    } catch (err) {
      console.error("[Supabase DB] Failed to initialize client:", err);
      return null;
    }
  }

  return null;
}

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  transfersTable: boolean;
  urlsTable: boolean;
  message: string;
}> {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      connected: false,
      transfersTable: false,
      urlsTable: false,
      message: "Supabase credentials not configured in environment.",
    };
  }

  try {
    const { error: transfersError } = await supabase
      .from("transfers")
      .select("code")
      .limit(1);

    const { error: urlsError } = await supabase
      .from("shortened_urls")
      .select("slug")
      .limit(1);

    const transfersOk = !transfersError;
    const urlsOk = !urlsError;

    return {
      connected: true,
      transfersTable: transfersOk,
      urlsTable: urlsOk,
      message:
        transfersOk && urlsOk
          ? "Supabase database connected and tables verified."
          : `Connected to Supabase, but schema tables missing (${transfersError?.message || urlsError?.message}). Please run schema.sql in Supabase SQL editor.`,
    };
  } catch (err: any) {
    return {
      connected: false,
      transfersTable: false,
      urlsTable: false,
      message: err.message || "Failed to reach Supabase database.",
    };
  }
}
