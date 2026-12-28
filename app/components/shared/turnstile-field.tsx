'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/app/components/theme-provider'
import { TURNSTILE_SITE_KEY, type Captcha } from '@/lib/use-contact-submit'

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string | undefined
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let scriptPromise: Promise<void> | null = null

function loadScript() {
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      scriptPromise = null
      script.remove()
      reject(new Error('Turnstile failed to load'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

/** Cloudflare Turnstile. Stays invisible unless Cloudflare needs the visitor to interact. */
export function TurnstileField({ captcha }: { captcha: Captcha }) {
  const container = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()
  const { attempt, setToken } = captcha

  // A token works once, so each new attempt renders a fresh widget.
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return
    let cancelled = false
    let widgetId: string | undefined

    loadScript()
      .then(() => {
        if (cancelled || !container.current) return
        widgetId = window.turnstile?.render(container.current, {
          sitekey: TURNSTILE_SITE_KEY,
          appearance: 'interaction-only',
          size: 'flexible',
          theme,
          callback: (token: string) => setToken(token),
          'expired-callback': () => setToken(null),
          'error-callback': () => setToken(null),
        })
      })
      .catch((error) => console.error(error))

    return () => {
      cancelled = true
      setToken(null)
      if (widgetId) window.turnstile?.remove(widgetId)
    }
  }, [attempt, setToken, theme])

  if (!TURNSTILE_SITE_KEY) return null
  return <div ref={container} style={{ gridColumn: '1 / -1' }} />
}
