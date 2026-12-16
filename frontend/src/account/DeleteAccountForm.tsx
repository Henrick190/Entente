import { authClient } from '../auth/authClient'
import { TextField } from '../components/TextField'
import { useForm } from '../components/useForm'
import { AccountForm } from './AccountForm'

interface DeleteAccountFormProps {
  slug: string
  onDeleted: () => void
  onCancel: () => void
}

export function DeleteAccountForm({ slug, onDeleted, onCancel }: DeleteAccountFormProps) {
  const { field, formError, isSubmitting, handleSubmit } = useForm(
    { confirmation: '' },
    { confirmation: (value) => (value.trim() === slug ? '' : `Écrivez exactement ${slug}`) },
    async () => {
      await authClient.deleteAccount()
      onDeleted()
    },
  )

  return (
    <AccountForm
      submitLabel="Supprimer définitivement"
      formError={formError}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <TextField
        {...field('confirmation')}
        label={`Écrivez ${slug} pour confirmer`}
        placeholder={slug}
        autoComplete="off"
        autoFocus
      />
    </AccountForm>
  )
}
