import { Resend } from "resend"

let resendClient: Resend | null = null

function getResendClient() {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error("Please add RESEND_API_KEY to .env.local")
    }
    resendClient = new Resend(apiKey)
  }
  return resendClient
}

const fromEmail = process.env.RESEND_FROM_EMAIL ?? "notifications@betacode.tech"

/** Shows "Betacode" as the sender, unless the variable already sets a name. */
export const resendFrom = fromEmail.includes("<") ? fromEmail : `Betacode <${fromEmail}>`

export { getResendClient as resend }
