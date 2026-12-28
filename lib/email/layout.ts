import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from "@/lib/site-routes"

/** Always the live site, so images and links also work in emails sent from previews or localhost. */
export const EMAIL_SITE_URL = "https://www.betacode.tech"

// Email clients ignore stylesheets and CSS variables, so the site colours are repeated here.
export const COLORS = {
  navy: "#1B1C51",
  muted: "#4A4B7A",
  coral: "#D8402F",
  surface: "#F4F4F8",
  border: "#E6E6EF",
} as const

const FONT = "Inter,'Helvetica Neue',Helvetica,Arial,sans-serif"
export const HEADING_FONT = `Montserrat,${FONT}`
export const MONO_FONT = "'JetBrains Mono',Menlo,Consolas,monospace"

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

/** `label` and `href` are escaped here. */
export function emailButton(label: string, href: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td bgcolor="${COLORS.coral}" style="border-radius:999px;">
      <a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:#FFFFFF;text-decoration:none;">${escapeHtml(label)}</a>
    </td></tr></table>`
}

type LayoutOptions = {
  lang: "en" | "pt"
  title: string
  /** Text shown next to the subject in the inbox. */
  preheader: string
  kicker: string
  /** Already escaped HTML rows, placed inside a single column. */
  body: string
  footerNote: string
}

/** Shared frame. Built with tables and inline styles because Outlook and Gmail need them. */
export function renderEmailLayout({ lang, title, preheader, kicker, body, footerNote }: LayoutOptions) {
  const link = `color:${COLORS.muted};text-decoration:underline;`
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<style>@media (max-width:480px){.px{padding-left:22px!important;padding-right:22px!important}.outer{padding:0!important}.card{border-radius:0!important}}</style>
</head>
<body style="margin:0;padding:0;background:${COLORS.surface};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.surface}"><tr><td class="outer" align="center" style="padding:32px 12px;">
<table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="max-width:600px;border-radius:20px;overflow:hidden;font-family:${FONT};color:${COLORS.navy};">
<tr><td class="px" bgcolor="${COLORS.navy}" style="padding:26px 40px;">
  <a href="${EMAIL_SITE_URL}/${lang}" style="text-decoration:none;"><img src="${EMAIL_SITE_URL}/assets/brand/logo-white.png" width="140" height="36" alt="Betacode" style="display:block;border:0;color:#FFFFFF;font-family:${HEADING_FONT};font-size:22px;font-weight:800;"></a>
</td></tr>
<tr><td height="4" bgcolor="#EB5648" style="height:4px;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td class="px" style="padding:36px 40px 0;">
  <p style="margin:0 0 10px;font-family:${MONO_FONT};font-size:12px;line-height:18px;color:#B83324;">${escapeHtml(kicker)}</p>
  <h1 style="margin:0;font-family:${HEADING_FONT};font-size:26px;line-height:32px;font-weight:800;letter-spacing:-0.4px;color:${COLORS.navy};word-break:break-word;">${escapeHtml(title)}</h1>
</td></tr>
<tr><td class="px" style="padding:18px 40px 36px;font-size:16px;line-height:26px;color:${COLORS.muted};">${body}</td></tr>
<tr><td class="px" style="padding:24px 40px 30px;border-top:1px solid ${COLORS.border};font-size:13px;line-height:20px;color:${COLORS.muted};">
  <p style="margin:0 0 12px;">${escapeHtml(footerNote)}</p>
  <p style="margin:0;"><strong style="color:${COLORS.navy};">Betacode</strong><br>Madan Parque, Rua dos Inventores, 2825-182 Caparica, Portugal<br>
  <a href="mailto:${CONTACT_EMAIL}" style="${link}">${CONTACT_EMAIL}</a> &nbsp;·&nbsp; <a href="tel:${CONTACT_PHONE_TEL}" style="${link}">${CONTACT_PHONE_DISPLAY}</a> &nbsp;·&nbsp; <a href="${EMAIL_SITE_URL}/${lang}" style="${link}">betacode.tech</a></p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`
}
