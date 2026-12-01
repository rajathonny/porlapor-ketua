import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig, getSupabaseSecretConfig } from "./env";

export function createSecretSupabaseClient() {
  const { url, secretKey } = getSupabaseSecretConfig();
  if (!url || !secretKey) {
    return null;
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createPublicSupabaseClient() {
  const { url, publishableKey } = getSupabasePublicConfig();
  if (!url || !publishableKey) {
    return null;
  }

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
