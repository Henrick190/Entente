const COMMON_DOMAINS = [
  'gmail.com',
  'hotmail.com',
  'hotmail.fr',
  'icloud.com',
  'laposte.net',
  'live.fr',
  'orange.fr',
  'outlook.com',
  'outlook.fr',
  'wanadoo.fr',
  'yahoo.com',
  'yahoo.fr',
]

const MAILBOXES = [
  { name: 'Gmail', url: 'https://mail.google.com/', domain: /^gmail\.com$/ },
  { name: 'Outlook', url: 'https://outlook.live.com/mail/', domain: /^(outlook|hotmail|live|msn)\./ },
  { name: 'Yahoo Mail', url: 'https://mail.yahoo.com/', domain: /^yahoo\./ },
  { name: 'iCloud Mail', url: 'https://www.icloud.com/mail', domain: /^(icloud|me|mac)\.com$/ },
]

function splitEmail(email: string): { user: string; domain: string } | null {
  const [user, domain, ...rest] = email.trim().toLowerCase().split('@')
  return user && domain && rest.length === 0 ? { user, domain } : null
}

/** Vrai si une seule faute sépare les deux mots : lettre en trop, oubliée, remplacée ou inversée. */
function isOneTypoAway(a: string, b: string): boolean {
  let start = 0
  while (start < a.length && a[start] === b[start]) start++
  let end = 0
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++

  const restA = a.slice(start, a.length - end)
  const restB = b.slice(start, b.length - end)
  if (restA.length <= 1 && restB.length <= 1) return true
  return restA.length === 2 && restB.length === 2 && restA[0] === restB[1] && restA[1] === restB[0]
}

/** Propose une correction si le domaine ressemble à une faute de frappe, par exemple « gmial.com ». */
export function suggestEmail(email: string): string | null {
  const parts = splitEmail(email)
  if (!parts || COMMON_DOMAINS.includes(parts.domain)) return null
  const match = parts.domain === 'gmail.fr' ? 'gmail.com' : COMMON_DOMAINS.find((domain) => isOneTypoAway(parts.domain, domain))
  return match ? `${parts.user}@${match}` : null
}

/** Boîte mail en ligne correspondant à l'adresse, si elle est connue. */
export function getMailbox(email: string): { name: string; url: string } | null {
  const domain = splitEmail(email)?.domain
  return (domain && MAILBOXES.find((mailbox) => mailbox.domain.test(domain))) || null
}

/** Lit l'e-mail transmis d'une page à l'autre (jamais dans l'URL : elle reste dans l'historique). */
export function getEmailFromState(state: unknown): string {
  return typeof state === 'object' && state !== null && 'email' in state && typeof state.email === 'string'
    ? state.email
    : ''
}
