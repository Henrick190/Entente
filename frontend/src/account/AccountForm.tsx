import type { FormEvent, ReactNode } from 'react'
import { QUIET_LINK_CLASS, SECONDARY_BUTTON_CLASS } from '../components/buttonStyles'
import { FormAlert } from '../components/FormAlert'
import { SubmitButton } from '../components/SubmitButton'

interface AccountFormProps {
  submitLabel: string
  formError: string | undefined
  isSubmitting: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
  children: ReactNode
}

export function AccountForm({ submitLabel, formError, isSubmitting, onSubmit, onCancel, children }: AccountFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !isSubmitting) onCancel()
      }}
      noValidate className="flex flex-col gap-6"
    >
      <FormAlert message={formError} />
      {children}
      <div className="flex flex-wrap gap-3">
        <SubmitButton
          label={submitLabel}
          pendingLabel="Un instant…"
          isSubmitting={isSubmitting}
          className={SECONDARY_BUTTON_CLASS}
        />
        <button type="button" onClick={onCancel} className={`${QUIET_LINK_CLASS} px-3`}>
          Annuler
        </button>
      </div>
    </form>
  )
}
