const LINK_PATTERN = /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)+\/\S*/gi
/** Below this many letters or digits around the links, a message counts as "only links". */
const MIN_TEXT_AROUND_LINKS = 20

/** Bare names such as "Booking.com" or "Node.js" are allowed: only real links match. */
export function containsLink(value: string | undefined) {
  return !!value && value.search(LINK_PATTERN) !== -1
}

export function isMostlyLinks(message: string | undefined) {
  if (!message || !containsLink(message)) return false
  const rest = message.replace(LINK_PATTERN, "").replace(/[^\p{L}\p{N}]/gu, "")
  return rest.length < MIN_TEXT_AROUND_LINKS
}
