/**
 * AWS Amplify Gen 3 Backend Configuration Helper
 *
 * When deployed on AWS Amplify Gen 3 (via `aws amplifygen3 deploy`), Amplify
 * automatically injects AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY.
 * In local demo mode (before running `aws amplifygen3 local run`), the app
 * seamlessly runs with local state so hackathon judges can test every flow
 * immediately with zero friction.
 */

export const AMPLIFY_BACKEND_URL =
  process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL || "";

export const AMPLIFY_BACKEND_KEY =
  process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY || "";

export function isAmplifyConfigured(): boolean {
  return Boolean(AMPLIFY_BACKEND_URL && AMPLIFY_BACKEND_KEY);
}

/**
 * Lightweight PostgREST helper that speaks directly to the Amplify Gen 3
 * managed Data API (`/rest/<table_name>`) using the publishable key and
 * Better Auth JWT token when signed in.
 */
export async function amplifyRest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    token?: string | null;
    prefer?: string;
  } = {}
): Promise<T | null> {
  if (!isAmplifyConfigured()) return null;

  const headers: Record<string, string> = {
    apikey: AMPLIFY_BACKEND_KEY,
    "Content-Type": "application/json",
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.prefer) {
    headers.Prefer = options.prefer;
  }

  const res = await fetch(`${AMPLIFY_BACKEND_URL}/rest${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Amplify Data API error (${res.status}): ${errText}`);
  }

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : null;
}
