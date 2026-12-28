import type { ContactRecord, ContactSource, ContactTopic, OutcomeId } from "@/lib/types/contact"
import { resend, resendFrom } from "@/lib/resend"
import { COLORS, EMAIL_SITE_URL, HEADING_FONT, emailButton, escapeHtml, renderEmailLayout } from "@/lib/email/layout"

const SOURCE_LABELS: Record<ContactSource, string> = {
  general: "General contact",
  "betacode-ventures": "Betacode Ventures",
  "price-calculator": "Price calculator",
}

const TOPIC_LABELS: Record<ContactTopic, string> = {
  project: "New project",
  legacy: "Modernise software",
  team: "Scale my team",
  ventures: "Betacode Ventures",
  other: "Something else",
}

const OUTCOME_LABELS: Record<OutcomeId, string> = {
  "self-managed-tech-teams": "Self-managed tech teams",
  "team-augmentation": "Team augmentation",
  support: "Support",
  training: "Training",
  "betacode-ventures": "Betacode Ventures",
}

/** Inbox filters may rely on these subjects: keep the text before the name stable. */
function getEmailSubject(contact: ContactRecord) {
  switch (contact.source) {
    case "general":
      return `New general contact: ${contact.name}`
    case "betacode-ventures":
      return `New ventures inquiry: ${contact.name}`
    case "price-calculator":
      return `New pricing calculator lead: ${contact.name}`
  }
}

type Row = { label: string; value: string; href?: string }

function getDetails(contact: ContactRecord): Row[] {
  const rows: Array<Row | false | undefined> = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    !!contact.phone && { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    !!contact.company && { label: "Company", value: contact.company },
    !!contact.website && { label: "Website", value: contact.website, href: contact.website },
    !!contact.topic && { label: "Topic", value: TOPIC_LABELS[contact.topic] },
    !!contact.stage && { label: "Startup stage", value: contact.stage },
    !!contact.when && { label: "When to start", value: contact.when },
    !!contact.selectedService && { label: "Selected service", value: OUTCOME_LABELS[contact.selectedService] },
    { label: "Language", value: contact.locale === "pt" ? "Portuguese" : "English" },
    {
      label: "Submitted",
      value: new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Europe/Lisbon",
      }).format(contact.createdAt),
    },
  ]
  return rows.filter((row): row is Row => !!row)
}

function getPricing(contact: ContactRecord): Row[] {
  if (contact.source !== "price-calculator") return []
  return [
    { label: "Price summary", value: contact.priceSummary || "N/A" },
    { label: "Recommended", value: contact.outcomes.map((id) => OUTCOME_LABELS[id]).join(", ") || "None" },
    ...contact.answerSummary.map(({ label, value }) => ({ label, value })),
  ]
}

function heading(text: string) {
  return `<h2 style="margin:30px 0 10px;font-family:${HEADING_FONT};font-size:16px;line-height:22px;font-weight:700;color:${COLORS.navy};">${escapeHtml(text)}</h2>`
}

function rowsTable(rows: Row[]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows
    .map(({ label, value, href }) => {
      const text = escapeHtml(value)
      const content = href ? `<a href="${escapeHtml(href)}" style="color:${COLORS.coral};text-decoration:underline;">${text}</a>` : text
      return `<tr>
      <td width="36%" valign="top" style="padding:10px 14px 10px 0;border-bottom:1px solid ${COLORS.border};font-size:14px;line-height:20px;color:${COLORS.muted};">${escapeHtml(label)}</td>
      <td valign="top" style="padding:10px 0;border-bottom:1px solid ${COLORS.border};font-size:14px;line-height:20px;font-weight:600;color:${COLORS.navy};word-break:break-word;">${content}</td>
    </tr>`
    })
    .join("")}</table>`
}

export function renderContactNotification(contact: ContactRecord) {
  const source = SOURCE_LABELS[contact.source]
  const details = getDetails(contact)
  const pricing = getPricing(contact)
  const adminUrl = `${EMAIL_SITE_URL}/admin`

  const html = renderEmailLayout({
    lang: "en",
    title: contact.name,
    preheader: contact.message || contact.priceSummary || source,
    kicker: `// new lead · ${source.toLowerCase()}`,
    footerNote: "Sent automatically by the Betacode website. Reply to this email to answer the contact directly.",
    body: `
    ${rowsTable(details)}
    ${
      contact.message
        ? `${heading("Message")}<div style="padding:18px 20px;background:${COLORS.surface};border-radius:14px;font-size:15px;line-height:24px;color:${COLORS.navy};word-break:break-word;">${escapeHtml(contact.message).replaceAll("\n", "<br>")}</div>`
        : ""
    }
    ${pricing.length > 0 ? heading("Estimate and answers") + rowsTable(pricing) : ""}
    <div style="height:28px;line-height:28px;font-size:0;">&nbsp;</div>
    ${emailButton("Reply by email", `mailto:${contact.email}`)}
    <p style="margin:16px 0 0;font-size:14px;line-height:20px;"><a href="${adminUrl}" style="color:${COLORS.muted};text-decoration:underline;">Open in the admin</a></p>`,
  })

  const lines = (rows: Row[]) => rows.map(({ label, value }) => `${label}: ${value}`).join("\n")
  const text = [
    `${source}: ${contact.name}`,
    lines(details),
    contact.message && `Message\n${contact.message}`,
    pricing.length > 0 && `Estimate and answers\n${lines(pricing)}`,
    `Admin: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join("\n\n")

  return { subject: getEmailSubject(contact), html, text }
}

export async function sendContactNotificationEmail(contact: ContactRecord, adminEmails: string[]) {
  if (adminEmails.length === 0) {
    return { success: false as const, error: "No admin emails configured" }
  }

  const { error } = await resend().emails.send({
    from: resendFrom,
    to: adminEmails,
    replyTo: contact.email,
    ...renderContactNotification(contact),
  })

  if (error) {
    return { success: false as const, error: error.message }
  }

  return { success: true as const }
}
