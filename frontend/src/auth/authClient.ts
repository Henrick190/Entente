import { suggestSlugs } from './slug'

/**
 * SIMULATION : il n'y a pas encore de backend. Rien n'est envoyé ni enregistré.
 * Ce fichier est le seul à remplacer par les appels à Better Auth ; les pages n'ont pas à changer.
 *
 * Pour voir les erreurs dans l'interface :
 * - nom d'utilisateur « deja-pris » : adresse déjà utilisée ;
 * - identifiant ou mot de passe « incorrect » : identification refusée.
 */
const DELAY_MS = 700
const TAKEN_SLUG = 'deja-pris'
const WRONG_VALUE = 'incorrect'

export interface Account {
  slug: string
  /** Dernier changement d'adresse, null si elle n'a jamais changé. */
  slugChangedAt: Date | null
  email: string
  hasPassword: boolean
  googleEmail: string | null
}

export type SlugResult = 'ok' | 'slug-taken'
export type CredentialsResult = 'ok' | 'invalid-credentials'

export interface SlugCheck {
  isAvailable: boolean
  /** Adresses proches et libres, si celle-ci est prise. */
  suggestions: string[]
}

export const DEMO_ACCOUNT: Account = {
  slug: 'marie-dupont',
  slugChangedAt: null,
  email: 'marie@exemple.fr',
  hasPassword: true,
  googleEmail: 'marie@exemple.fr',
}

function simulate<T>(result: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(result), DELAY_MS))
}

function checkPassword(password: string): CredentialsResult {
  return password === WRONG_VALUE ? 'invalid-credentials' : 'ok'
}

export const authClient = {
  checkSlug: (slug: string): Promise<SlugCheck> =>
    simulate({ isAvailable: slug !== TAKEN_SLUG, suggestions: slug === TAKEN_SLUG ? suggestSlugs(slug) : [] }),

  signUp: (input: { slug: string; email: string; password: string }): Promise<SlugResult> =>
    simulate(input.slug === TAKEN_SLUG ? 'slug-taken' : 'ok'),

  signIn: (input: { identifier: string; password: string }): Promise<CredentialsResult> =>
    simulate(input.identifier === WRONG_VALUE ? 'invalid-credentials' : checkPassword(input.password)),

  /** Avec Better Auth, le navigateur part chez Google puis revient sur la page indiquée. */
  continueWithGoogle: (): Promise<void> => simulate(undefined),

  chooseSlug: (slug: string): Promise<SlugResult> => simulate(slug === TAKEN_SLUG ? 'slug-taken' : 'ok'),

  sendConfirmationEmail: (email: string): Promise<void> => simulate(void email),

  sendPasswordResetEmail: (email: string): Promise<void> => simulate(void email),

  /** Le jeton vient du lien reçu par e-mail. */
  resetPassword: (input: { token: string | null; password: string }): Promise<void> => simulate(void input),

  changeSlug: (input: { slug: string; password: string }): Promise<SlugResult | CredentialsResult> =>
    simulate(checkPassword(input.password) !== 'ok' ? 'invalid-credentials' : input.slug === TAKEN_SLUG ? 'slug-taken' : 'ok'),

  changeEmail: (email: string): Promise<void> => simulate(void email),

  changePassword: (input: { currentPassword: string; newPassword: string }): Promise<CredentialsResult> =>
    simulate(checkPassword(input.currentPassword)),

  setGoogleLinked: (linked: boolean): Promise<void> => simulate(void linked),

  deleteAccount: (): Promise<void> => simulate(undefined),
}
