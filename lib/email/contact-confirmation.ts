import type { ContactRecord, ContactTopic } from "@/lib/types/contact"
import { resend, resendFrom } from "@/lib/resend"
import { CONTACT_EMAIL } from "@/lib/site-routes"
import { COLORS, EMAIL_SITE_URL, HEADING_FONT, emailButton, escapeHtml, renderEmailLayout } from "@/lib/email/layout"

type Step = { title: string; text: string }
type SourceCopy = { subject: string; kicker: string; title: string; intro: string; steps: Step[] }
type Copy = {
  greeting: string
  nextTitle: string
  topicLabel: string
  topics: Record<ContactTopic, string>
  replyHint: string
  cta: string
  sign: string
  team: string
  notYou: string
  sources: Record<ContactRecord["source"], SourceCopy>
}

const COPY: Record<ContactRecord["locale"], Copy> = {
  pt: {
    greeting: "Olá,",
    nextTitle: "O que acontece a seguir",
    topicLabel: "Assunto",
    topics: {
      project: "Novo projeto",
      legacy: "Modernizar software",
      team: "Reforçar a equipa",
      ventures: "Betacode Ventures",
      other: "Outro assunto",
    },
    replyHint: "Quer acrescentar alguma coisa? Basta responder a este email.",
    cta: "Ler os nossos insights",
    sign: "Com os melhores cumprimentos,",
    team: "A equipa Betacode",
    notYou: "Recebeu este email porque o seu endereço foi indicado num formulário em betacode.tech. Se não foi você, pode ignorá-lo.",
    sources: {
      general: {
        subject: "Recebemos o seu pedido | Betacode",
        kicker: "// mensagem recebida",
        title: "Obrigado pelo seu contacto",
        intro: "Recebemos a sua mensagem e alguém da nossa equipa vai analisá-la com atenção.",
        steps: [
          { title: "Lemos o seu pedido", text: "Analisamos a mensagem e o contexto que partilhou." },
          { title: "Respondemos", text: "Por email ou telefone, com perguntas ou uma primeira opinião sobre o caminho." },
          { title: "Marcamos uma conversa", text: "Se fizer sentido para os dois lados, combinamos uma chamada para aprofundar." },
        ],
      },
      "betacode-ventures": {
        subject: "Recebemos a sua candidatura | Betacode",
        kicker: "// candidatura recebida",
        title: "Obrigado pela sua candidatura",
        intro: "Recebemos a sua candidatura à Betacode Ventures e vamos analisar a ideia com atenção.",
        steps: [
          { title: "Analisamos a sua ideia", text: "Olhamos para o problema, a fase do projeto e o contexto que partilhou." },
          { title: "Entramos em contacto", text: "Respondemos por email, com perguntas ou com os próximos passos." },
          { title: "Marcamos uma conversa", text: "Se fizer sentido para os dois lados, combinamos uma chamada para aprofundar." },
        ],
      },
      "price-calculator": {
        subject: "Recebemos o seu pedido de proposta | Betacode",
        kicker: "// pedido de proposta recebido",
        title: "Obrigado pelo seu pedido de proposta",
        intro: "Recebemos a sua estimativa e as respostas que nos deu. São o ponto de partida para a sua proposta.",
        steps: [
          { title: "Analisamos o seu caso", text: "Revemos as suas respostas e a descrição do projeto." },
          { title: "Entramos em contacto", text: "Falamos consigo para perceber melhor o projeto." },
          { title: "Recebe uma proposta à medida", text: "Por email, depois de falarmos." },
        ],
      },
    },
  },
  en: {
    greeting: "Hello,",
    nextTitle: "What happens next",
    topicLabel: "Topic",
    topics: {
      project: "New project",
      legacy: "Modernise software",
      team: "Scale my team",
      ventures: "Betacode Ventures",
      other: "Something else",
    },
    replyHint: "Want to add something? Just reply to this email.",
    cta: "Read our insights",
    sign: "Kind regards,",
    team: "The Betacode team",
    notYou: "You received this email because your address was entered in a form on betacode.tech. If that wasn’t you, you can ignore it.",
    sources: {
      general: {
        subject: "We received your request | Betacode",
        kicker: "// message received",
        title: "Thank you for getting in touch",
        intro: "We received your message and someone on our team will review it carefully.",
        steps: [
          { title: "We read your request", text: "We review your message and the context you shared." },
          { title: "We reply", text: "By email or phone, with questions or a first take on the way forward." },
          { title: "We set up a call", text: "If it makes sense for both sides, we schedule a call to go deeper." },
        ],
      },
      "betacode-ventures": {
        subject: "We received your application | Betacode",
        kicker: "// application received",
        title: "Thank you for your application",
        intro: "We received your application to Betacode Ventures and will review your idea carefully.",
        steps: [
          { title: "We review your idea", text: "We look at the problem, the stage you’re at and the context you shared." },
          { title: "We get in touch", text: "We reply by email, with questions or next steps." },
          { title: "We set up a call", text: "If it makes sense for both sides, we schedule a call to go deeper." },
        ],
      },
      "price-calculator": {
        subject: "We received your proposal request | Betacode",
        kicker: "// proposal request received",
        title: "Thank you for your proposal request",
        intro: "We received your estimate and your answers. They are the starting point for your proposal.",
        steps: [
          { title: "We review your case", text: "We go through your answers and project description." },
          { title: "We get in touch", text: "We talk to you to understand the project better." },
          { title: "You get a tailored proposal", text: "By email, after we talk." },
        ],
      },
    },
  },
}

/**
 * The address is not verified, so anyone can make us write to a third party.
 * Never put text typed by the visitor in this email: bots used the name to send spam links.
 * Only fixed copy, chosen by source, topic and locale, is safe here.
 */
export function renderContactConfirmation(contact: Pick<ContactRecord, "locale" | "source" | "topic">) {
  const c = COPY[contact.locale]
  const s = c.sources[contact.source]
  const topic = contact.source === "general" && contact.topic ? c.topics[contact.topic] : undefined
  const insightsUrl = `${EMAIL_SITE_URL}/${contact.locale}/insights`

  const steps = s.steps
    .map(
      (step, i) => `<tr>
      <td width="44" valign="top" style="padding:${i ? 16 : 0}px 0 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="30" height="30" align="center" bgcolor="#FFFFFF" style="border:1px solid ${COLORS.border};border-radius:15px;font-size:13px;line-height:30px;font-weight:700;color:${COLORS.coral};">${i + 1}</td></tr></table></td>
      <td valign="top" style="padding:${i ? 16 : 0}px 0 0;font-size:14px;line-height:21px;color:${COLORS.muted};"><strong style="font-size:15px;color:${COLORS.navy};">${escapeHtml(step.title)}</strong><br>${escapeHtml(step.text)}</td>
    </tr>`
    )
    .join("")

  const html = renderEmailLayout({
    lang: contact.locale,
    title: s.title,
    preheader: s.intro,
    kicker: s.kicker,
    footerNote: c.notYou,
    body: `
    <p style="margin:0 0 12px;">${escapeHtml(c.greeting)}</p>
    <p style="margin:0 0 ${topic ? 12 : 26}px;">${escapeHtml(s.intro)}</p>
    ${topic ? `<p style="margin:0 0 26px;">${escapeHtml(c.topicLabel)}: <strong style="color:${COLORS.navy};">${escapeHtml(topic)}</strong></p>` : ""}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.surface}" style="border-radius:16px;"><tr><td style="padding:24px;">
      <p style="margin:0 0 18px;font-family:${HEADING_FONT};font-size:16px;line-height:22px;font-weight:700;color:${COLORS.navy};">${escapeHtml(c.nextTitle)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>
    </td></tr></table>
    <p style="margin:26px 0 22px;">${escapeHtml(c.replyHint)}</p>
    ${emailButton(c.cta, insightsUrl)}
    <p style="margin:28px 0 0;">${escapeHtml(c.sign)}<br><strong style="color:${COLORS.navy};">${escapeHtml(c.team)}</strong></p>`,
  })

  const text = [
    c.greeting,
    s.intro,
    topic && `${c.topicLabel}: ${topic}`,
    `${c.nextTitle}\n${s.steps.map((step, i) => `${i + 1}. ${step.title}: ${step.text}`).join("\n")}`,
    c.replyHint,
    `${c.cta}: ${insightsUrl}`,
    `${c.sign}\n${c.team}`,
    c.notYou,
  ]
    .filter(Boolean)
    .join("\n\n")

  return { subject: s.subject, html, text }
}

export async function sendContactConfirmationEmail(contact: ContactRecord) {
  const { error } = await resend().emails.send({
    from: resendFrom,
    to: [contact.email],
    replyTo: CONTACT_EMAIL,
    ...renderContactConfirmation(contact),
  })

  if (error) return { success: false as const, error: error.message }
  return { success: true as const }
}
