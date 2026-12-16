import { useEffect, useState, type ReactNode } from 'react'
import { PRIMARY_BUTTON_CLASS, QUIET_LINK_CLASS, SECONDARY_BUTTON_CLASS } from '../components/buttonStyles'
import { SplitLayout } from '../components/SplitLayout'

import { getMailbox } from './emailHelp'

const RESEND_DELAY_SECONDS = 30

interface CheckInboxProps {
  title: string
  intro: ReactNode
  email: string
  onResend: () => Promise<void>
  onEditAddress: () => void
}

export function CheckInbox({ title, intro, email, onResend, onEditAddress }: CheckInboxProps) {
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [status, setStatus] = useState('')
  const mailbox = getMailbox(email)
  const isWaiting = secondsLeft > 0

  useEffect(() => {
    if (!isWaiting) return
    const interval = setInterval(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => clearInterval(interval)
  }, [isWaiting])

  async function handleResend() {
    setSecondsLeft(RESEND_DELAY_SECONDS)
    setStatus('')
    try {
      await onResend()
      setStatus('Nouvelle demande envoyée')
    } catch {
      setSecondsLeft(0)
      setStatus('L’envoi n’a pas abouti, réessayez')
    }
  }

  return (
    <SplitLayout title={title} intro={intro} focusTitle>
      {mailbox && (
        <a href={mailbox.url} target="_blank" rel="noreferrer" className={`${PRIMARY_BUTTON_CLASS} mb-12 w-full`}>
          Ouvrir {mailbox.name}
        </a>
      )}
      <h2 className="text-xl/6 font-medium">Vous n’avez rien reçu&nbsp;?</h2>
      <p className="mt-2 mb-6 text-ink-muted">
        Regardez dans vos courriers indésirables, ou demandez un nouvel e-mail.
      </p>
      <button
        type="button"
        onClick={handleResend}
        disabled={isWaiting}
        className={`${SECONDARY_BUTTON_CLASS} w-full tabular-nums`}
      >
        {isWaiting ? `Renvoyer dans ${secondsLeft} s` : 'Renvoyer l’e-mail'}
      </button>
      <p role="status" className="mt-3 min-h-6 text-sm/6 text-ink-muted">
        {status}
      </p>
      <button type="button" onClick={onEditAddress} className={QUIET_LINK_CLASS}>
        Modifier l’adresse
      </button>
    </SplitLayout>
  )
}
