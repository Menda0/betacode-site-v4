'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { sendGAEvent } from '@next/third-parties/google'
import type { ContactSubmission } from '@/lib/contact-validation'
import { containsLink } from '@/lib/spam'

export type SubmitStatus = 'idle' | 'sending' | 'error'
export type SubmitError = 'rate' | 'link' | 'captcha' | 'generic' | null
export type Captcha = { attempt: number; setToken: (token: string | null) => void }

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const CAPTCHA_WAIT_MS = 8000

/** Posts a form to /api/contacts and tracks a conversion event on success. */
export function useContactSubmit() {
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [error, setError] = useState<SubmitError>(null)
  const [attempt, setAttempt] = useState(0)
  const token = useRef<string | null>(null)

  const setToken = useCallback((value: string | null) => {
    token.current = value
  }, [])
  const captcha = useMemo<Captcha>(() => ({ attempt, setToken }), [attempt, setToken])

  const submit = useCallback(async (payload: ContactSubmission): Promise<boolean> => {
    const fail = (reason: SubmitError) => {
      setError(reason)
      setStatus('error')
      return false
    }

    const company = 'company' in payload.contact ? payload.contact.company : undefined
    if (containsLink(payload.contact.name) || containsLink(company)) return fail('link')

    setStatus('sending')
    setError(null)
    try {
      if (TURNSTILE_SITE_KEY) {
        // The check runs in the background, so give it a moment if the visitor was faster.
        const deadline = Date.now() + CAPTCHA_WAIT_MS
        while (!token.current && Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
        if (!token.current) return fail('captcha')
      }
      const captchaToken = token.current ?? undefined
      token.current = null
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, captchaToken }),
      })
      if (!res.ok) {
        setAttempt((n) => n + 1)
        return fail(res.status === 429 ? 'rate' : res.status === 403 ? 'captcha' : 'generic')
      }
      trackEvent('form_submit', { form: payload.source, locale: payload.locale })
      setStatus('idle')
      return true
    } catch {
      setAttempt((n) => n + 1)
      return fail('generic')
    }
  }, [])

  return { submit, captcha, status, error, sending: status === 'sending' }
}

export function trackEvent(name: string, params: Record<string, string | number>) {
  try {
    sendGAEvent('event', name, params)
  } catch {
    // Analytics must never break the UI.
  }
}
