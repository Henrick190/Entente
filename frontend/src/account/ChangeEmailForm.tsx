import { authClient } from '../auth/authClient'
import { EmailField } from '../auth/EmailField'
import { validateEmail } from '../auth/validation'
import { useForm } from '../components/useForm'
import { AccountForm } from './AccountForm'

interface ChangeEmailFormProps {
  onChanged: (email: string) => void
  onCancel: () => void
}

export function ChangeEmailForm({ onChanged, onCancel }: ChangeEmailFormProps) {
  const { field, formError, isSubmitting, handleSubmit } = useForm(
    { email: '' },
    { email: validateEmail },
    async ({ email }) => {
      await authClient.changeEmail(email.trim())
      onChanged(email.trim())
    },
  )

  return (
    <AccountForm
      submitLabel="Enregistrer l’e-mail"
      formError={formError}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <EmailField {...field('email')} label="Nouvel e-mail" autoFocus />
    </AccountForm>
  )
}
