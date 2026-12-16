import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FOCUS_CLASS } from '../components/buttonStyles'

interface AccountRowProps {
  label?: string
  children: ReactNode
  actionLabel: string
  /** Nom complet de l'action pour les lecteurs d'écran, par exemple « Modifier l'e-mail ». */
  actionName: string
  isDanger?: boolean
  renderForm: (close: () => void) => ReactNode
}

/** Une ligne de réglage dont le formulaire s'ouvre sur place. */
export function AccountRow({ label, children, actionLabel, actionName, isDanger, renderForm }: AccountRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  // Rend le focus au bouton qui avait ouvert le formulaire.
  useEffect(() => {
    if (wasOpen.current && !isOpen) openerRef.current?.focus()
    wasOpen.current = isOpen
  }, [isOpen])

  return (
    <div className="flex flex-wrap items-start gap-x-6 border-line py-3 not-last:border-b">
      {label && <h3 className="w-34 leading-11 text-ink-muted">{label}</h3>}
      <div className="min-w-0 flex-[1_1_200px] py-2.5">
        {children}
        {isOpen && (
          <div className="mt-4 max-w-105 animate-fade pb-2 motion-reduce:animate-none">
            {renderForm(() => setIsOpen(false))}
          </div>
        )}
      </div>
      {!isOpen && (
        <button
          ref={openerRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={actionName}
          className={`min-h-11 cursor-pointer font-medium underline-offset-4 hover:underline ${isDanger ? 'text-ink' : 'text-primary'} ${FOCUS_CLASS}`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
