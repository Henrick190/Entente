export const SLUG_MIN_LENGTH = 3
export const SLUG_MAX_LENGTH = 30
export const SLUG_CHANGE_INTERVAL_DAYS = 30

/** Premiers segments des routes du site : un prestataire ne doit pas pouvoir les masquer. */
export const RESERVED_SLUGS: readonly string[] = [
  'admin',
  'api',
  'compte',
  'conditions-generales',
  'confidentialite',
  'confirmation-email',
  'connexion',
  'cookies',
  'inscription',
  'mentions-legales',
  'mot-de-passe',
]

/** Mise en forme pendant la saisie : garde un tiret final, pour pouvoir taper « marie- ». */
export function formatSlugInput(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-/, '')
    .slice(0, SLUG_MAX_LENGTH)
}

/** Version définitive, à envoyer au backend. */
export function toSlug(value: string): string {
  return formatSlugInput(value).replace(/-$/, '')
}

/** Renvoie un message d'erreur, ou une chaîne vide si l'adresse est valide. */
export function validateSlug(value: string): string {
  const slug = toSlug(value)
  if (!slug) return 'Choisissez un nom d’utilisateur'
  if (slug.length < SLUG_MIN_LENGTH) return `Il faut au moins ${SLUG_MIN_LENGTH} caractères`
  if (RESERVED_SLUGS.includes(slug)) return 'Ce nom est réservé, choisissez-en un autre'
  return ''
}

/** Variantes à proposer quand une adresse est prise. Le backend ne garde que celles qui sont libres. */
export function suggestSlugs(slug: string): string[] {
  return ['rdv', 'pro', '2'].map((suffix) => {
    const base = slug.slice(0, SLUG_MAX_LENGTH - suffix.length - 1).replace(/-$/, '')
    return `${base}-${suffix}`
  })
}

/** Date à partir de laquelle l'adresse peut de nouveau changer, ou null si c'est déjà possible. */
export function getNextSlugChangeDate(lastChangedAt: Date | null, now: Date): Date | null {
  if (!lastChangedAt) return null
  const next = new Date(lastChangedAt.getTime() + SLUG_CHANGE_INTERVAL_DAYS * 24 * 60 * 60 * 1000)
  return next > now ? next : null
}
