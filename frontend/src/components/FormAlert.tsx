import { ErrorIcon } from './ErrorIcon'

/** Erreur qui concerne tout le formulaire, pas un champ précis. */
export function FormAlert({ message }: { message: string | undefined }) {
  if (!message) return null
  return (
    <p role="alert" className="flex gap-3 rounded-md border border-ink bg-surface px-4 py-3 text-sm/5 font-medium">
      <ErrorIcon />
      {message}
    </p>
  )
}
