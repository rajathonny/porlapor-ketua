export function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  return {
    url: url || null,
    publishableKey: publishableKey || null,
  };
}

export function getSupabaseSecretConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();

  return {
    url: url || null,
    secretKey: secretKey || null,
  };
}

export function isSupabaseConfigured(): boolean {
  const { url, secretKey } = getSupabaseSecretConfig();
  return Boolean(url && secretKey);
}

export function getAdminCredentials() {
  const isProd = process.env.NODE_ENV === "production";
  const password = process.env.ADMIN_PASSWORD?.trim();
  const sessionSecret = process.env.SESSION_SECRET?.trim();

  return {
    password: password || (isProd ? null : "admin123"),
    sessionSecret:
      sessionSecret ||
      (isProd ? null : "laporku-local-dev-session-secret-key"),
  };
}
