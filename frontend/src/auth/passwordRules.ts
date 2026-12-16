export const PASSWORD_MIN_LENGTH = 12
/** Limite de Better Auth : au-delà, le calcul de l'empreinte coûterait trop cher au serveur. */
export const PASSWORD_MAX_LENGTH = 128

/** Ce qui doit rester une fois retirés les mots courants, les suites et les répétitions. */
const MIN_UNPREDICTABLE_LENGTH = 8
/** En dessous, un morceau de nom se retrouve par hasard dans trop de mots. */
const MIN_PERSONAL_LENGTH = 4
const MIN_SEQUENCE_LENGTH = 4

const COMMON_WORDS = [
  'motdepasse', 'password', 'passe', 'bonjour', 'soleil', 'loulou', 'doudou', 'chouchou', 'jetaime', 'amour',
  'marseille', 'france', 'paris', 'football', 'iloveyou', 'welcome', 'admin', 'secret', 'dragon', 'monkey',
  'entente', 'rendezvous', '123', '321',
]

const SEQUENCES = [
  'abcdefghijklmnopqrstuvwxyz', '01234567890',
  'azertyuiop', 'qsdfghjklm', 'wxcvbn',
  'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
].flatMap((row) => [row, [...row].reverse().join('')])

const LOOKALIKES: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '@': 'a', $: 's', '!': 'i' }

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function removeSequences(value: string): string {
  let result = ''
  let index = 0
  while (index < value.length) {
    let length = 0
    for (const row of SEQUENCES) {
      let run = 1
      while (index + run <= value.length && row.includes(value.slice(index, index + run))) run++
      length = Math.max(length, run - 1)
    }
    if (length >= MIN_SEQUENCE_LENGTH) {
      index += length
    } else {
      result += value[index]
      index++
    }
  }
  return result
}

function getUnpredictableLength(value: string): number {
  let rest = removeSequences(value)
  for (const word of COMMON_WORDS) rest = rest.replaceAll(word, '')
  return rest
    .replace(/(19|20)\d{2}/g, '') // années
    .replace(/(.+?)\1+/g, '$1') // répétitions, comme « aaaa » ou « lulu »
    .length
}

function isHardToGuess(password: string): boolean {
  const plain = normalize(password)
  const withoutLookalikes = [...plain].map((character) => LOOKALIKES[character] ?? character).join('')
  return [plain, withoutLookalikes].every((value) => getUnpredictableLength(value) >= MIN_UNPREDICTABLE_LENGTH)
}

/** Morceaux du nom et de l'e-mail à ne pas retrouver dans le mot de passe. */
function getPersonalParts(personalInfo: readonly string[]): string[] {
  return personalInfo
    .flatMap((info) => normalize(info.split('@')[0] ?? '').split(/[^a-z0-9]+/))
    .filter((part) => part.length >= MIN_PERSONAL_LENGTH)
}

export interface PasswordCheck {
  label: string
  error: string
  isMet: boolean
}

/**
 * Règles affichées pendant la saisie. Pas de majuscule, chiffre ou symbole obligatoires :
 * ils mènent à « Motdepasse1! », alors qu'une phrase longue est plus sûre et se retient mieux.
 */
export function getPasswordChecks(password: string, personalInfo: readonly string[] = []): PasswordCheck[] {
  const normalized = normalize(password)
  const length = [...password].length

  return [
    {
      label: `${PASSWORD_MIN_LENGTH} caractères au minimum`,
      error: `Il faut au moins ${PASSWORD_MIN_LENGTH} caractères`,
      isMet: length >= PASSWORD_MIN_LENGTH,
    },
    {
      label: 'Sans votre nom ni votre e-mail',
      error: 'Retirez votre nom ou votre e-mail du mot de passe',
      isMet: length > 0 && !getPersonalParts(personalInfo).some((part) => normalized.includes(part)),
    },
    {
      label: 'Difficile à deviner, pas comme azerty ou 1234',
      error: 'Trop facile à deviner, ajoutez des mots sans lien entre eux',
      isMet: isHardToGuess(password),
    },
  ]
}

/** Renvoie un message d'erreur, ou une chaîne vide si le mot de passe est accepté. */
export function validateNewPassword(password: string, personalInfo: readonly string[] = []): string {
  if (!password) return 'Choisissez un mot de passe'
  if ([...password].length > PASSWORD_MAX_LENGTH) return `${PASSWORD_MAX_LENGTH} caractères au maximum`
  return getPasswordChecks(password, personalInfo).find((check) => !check.isMet)?.error ?? ''
}
