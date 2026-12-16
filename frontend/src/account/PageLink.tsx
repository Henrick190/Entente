import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { getNextSlugChangeDate } from '../auth/slug'
import type { Account } from '../auth/authClient'
import { PRIMARY_BUTTON_CLASS, QUIET_LINK_CLASS, SECONDARY_BUTTON_CLASS } from '../components/buttonStyles'
import { ChangeSlugForm } from './ChangeSlugForm'

const COPIED_DELAY_MS = 2000
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })

const COPY_LABELS = { idle: 'Copier le lien', copied: 'Lien copié', failed: 'Copie impossible' }

/** Le partage du système n'est utile que sur un appareil tactile. */
function canShare(): boolean {
  return typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches
}

interface PageLinkProps {
  account: Account
  onSlugChanged: (slug: string) => void
}

export function PageLink({ account, onSlugChanged }: PageLinkProps) {
  const [copyState, setCopyState] = useState<keyof typeof COPY_LABELS>('idle')
  const [isEditing, setIsEditing] = useState(false)
  const [previousSlug, setPreviousSlug] = useState<string | null>(null)
  const copyTimer = useRef<number | undefined>(undefined)
  const nextChangeDate = getNextSlugChangeDate(account.slugChangedAt, new Date())

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  const url = `${window.location.origin}/${account.slug}`

  async function handleShare() {
    // Fermer la fenêtre de partage sans choisir n'est pas une erreur.
    await navigator.share({ title: 'Prendre rendez-vous', url }).catch(() => undefined)
  }

  async function handleCopy() {
    window.clearTimeout(copyTimer.current)
    try {
      await navigator.clipboard.writeText(url)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), COPIED_DELAY_MS)
  }

  function handleChanged(slug: string) {
    setPreviousSlug(account.slug)
    setIsEditing(false)
    onSlugChanged(slug)
  }

  return (
    <section aria-label="Votre lien" className="pt-8 pb-12 lg:pt-16 lg:pb-20">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
        <div className="min-w-0 flex-[1_1_320px]">
          <p className="text-[clamp(40px,7.2vw,88px)] leading-none font-medium tracking-[-0.04em] wrap-anywhere">
            /{account.slug}
          </p>
          <p className="mt-6 max-w-120 text-lg/normal text-ink-muted">
            Le lien à donner à vos clients. Vous pouvez l’imprimer ou l’ajouter à vos réseaux.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleCopy} className={`${PRIMARY_BUTTON_CLASS} min-w-38`}>
            <span aria-live="polite">{COPY_LABELS[copyState]}</span>
          </button>
          {canShare() && (
            <button type="button" onClick={handleShare} className={SECONDARY_BUTTON_CLASS}>
              Partager
            </button>
          )}
          <Link to={`/${account.slug}`} className={SECONDARY_BUTTON_CLASS}>
            Voir ma page
          </Link>
        </div>
      </div>

      <div className="mt-4 max-w-120">
        {previousSlug && (
          <p role="status" className="mb-2 font-medium wrap-anywhere">
            Adresse modifiée. /{previousSlug} mène maintenant à /{account.slug}.
          </p>
        )}
        {nextChangeDate ? (
          <p className="text-sm text-ink-muted">
            Prochain changement d’adresse possible le {dateFormat.format(nextChangeDate)}.
          </p>
        ) : isEditing ? (
          <div className="mt-4 max-w-105 animate-fade motion-reduce:animate-none">
            <ChangeSlugForm account={account} onChanged={handleChanged} onCancel={() => setIsEditing(false)} />
          </div>
        ) : (
          <button type="button" onClick={() => setIsEditing(true)} className={QUIET_LINK_CLASS}>
            Changer l’adresse
          </button>
        )}
      </div>
    </section>
  )
}
