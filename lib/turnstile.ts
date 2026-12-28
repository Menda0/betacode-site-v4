const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

/**
 * Checks a Turnstile token with Cloudflare. Skipped while TURNSTILE_SECRET_KEY is not set,
 * so the forms keep working before the keys exist. Set it together with
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY (read at build time): with only the secret, every submission fails.
 */
export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        response: token,
        ...(ip !== "unknown" && { remoteip: ip }),
      }),
      signal: AbortSignal.timeout(5000),
    })
    const result = (await res.json()) as { success?: boolean; "error-codes"?: string[] }
    if (!result.success) console.warn("Turnstile rejected a submission:", result["error-codes"])
    return result.success === true
  } catch (error) {
    console.error("Turnstile verification failed:", error)
    return false
  }
}
