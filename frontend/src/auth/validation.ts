/** Chaque fonction renvoie un message d'erreur, ou une chaîne vide si la valeur est valide. */
export function validateEmail(value: string): string {
  if (!value.trim()) return 'Indiquez votre e-mail'
  return /^\S+@\S+\.\S+$/.test(value.trim())
    ? ''
    : 'Cette adresse n’est pas complète, par exemple nom@domaine.fr'
}

export function validateCurrentPassword(value: string): string {
  return value ? '' : 'Indiquez votre mot de passe'
}

export function validateIdentifier(value: string): string {
  return value.trim() ? '' : 'Indiquez votre e-mail ou votre nom d’utilisateur'
}
