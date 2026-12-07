import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

// Supabase client for Server Components and Server Actions.
// The user's session is stored in cookies, so every query runs as that user
// and is checked against the RLS policies.
export async function createClient() {
  // Read cookies first: it marks the caller as request-time rendering,
  // so the build skips it instead of failing when env vars are missing.
  const cookieStore = await cookies();
  // With Partial Prefetching cookies() can resolve during a runtime prerender.
  // The Supabase client reads Date.now() to check token expiry, so tell Next.js
  // that request-time IO follows. Resolves immediately during a real request.
  await io();
  const { url, key } = getSupabaseEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The session is refreshed in proxy.ts instead.
        }
      },
    },
  });
}
