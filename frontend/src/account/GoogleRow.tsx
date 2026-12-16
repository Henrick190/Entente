import { useState } from 'react'
import { authClient, type Account } from '../auth/authClient'
import { FOCUS_CLASS } from '../components/buttonStyles'

interface GoogleRowProps {
  account: Account
  onChanged: (googleEmail: string | null) => void
}

export function GoogleRow({ account, onChanged }: GoogleRowProps) {
  const [isPending, setIsPending] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const isLinked = account.googleEmail !== null
  // Sans mot de passe, délier Google ferait perdre l'accès au compte.
  const isLocked = isLinked && !account.hasPassword

  async function handleToggle() {
    setIsPending(true)
    setHasFailed(false)
    try {
      await authClient.setGoogleLinked(!isLinked)
      onChanged(isLinked ? null : account.email)
    } catch {
      setHasFailed(true)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="flex flex-wrap items-start gap-x-6 py-3">
      <h3 className="w-34 leading-11 text-ink-muted">Google</h3>
      <div className="min-w-0 flex-[1_1_200px] py-2.5">
        <p className="wrap-anywhere">{isLinked ? `Relié à ${account.googleEmail}` : 'Non relié'}</p>
        {isLocked && (
          <p className="mt-1 text-sm text-ink-muted">Créez un mot de passe avant de délier Google.</p>
        )}
        {hasFailed && (
          <p role="alert" className="mt-1 text-sm font-medium">
            Le changement n’a pas abouti, réessayez.
          </p>
        )}
      </div>
      {!isLocked && (
        <button
          type="button"
          onClick={handleToggle}
          disabled={isPending}
          aria-label={isLinked ? 'Délier Google' : 'Relier Google'}
          className={`min-h-11 cursor-pointer font-medium text-primary underline-offset-4 hover:underline disabled:cursor-default disabled:text-ink-muted ${FOCUS_CLASS}`}
        >
          {isLinked ? 'Délier' : 'Relier'}
        </button>
      )}
    </div>
  )
}
