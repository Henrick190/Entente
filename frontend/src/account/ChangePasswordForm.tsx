import { authClient, type Account } from '../auth/authClient'
import { NewPasswordField } from '../auth/NewPasswordField'
import { validateNewPassword } from '../auth/passwordRules'
import { validateCurrentPassword } from '../auth/validation'
import { PasswordField } from '../components/PasswordField'
import { useForm } from '../components/useForm'
import { AccountForm } from './AccountForm'

interface ChangePasswordFormProps {
  account: Account
  onChanged: () => void
  onCancel: () => void
}

export function ChangePasswordForm({ account, onChanged, onCancel }: ChangePasswordFormProps) {
  // Un compte créé avec Google n'a pas de mot de passe : on en crée alors un premier.
  const { hasPassword } = account
  const personalInfo = [account.slug, account.email]
  const { field, formError, isSubmitting, handleSubmit } = useForm(
    { currentPassword: '', newPassword: '' },
    {
      currentPassword: hasPassword ? validateCurrentPassword : () => '',
      newPassword: (value, { currentPassword }) =>
        value && value === currentPassword
          ? 'Choisissez un mot de passe différent de l’actuel'
          : validateNewPassword(value, personalInfo),
    },
    async (values) => {
      const result = await authClient.changePassword(values)
      if (result === 'invalid-credentials') return { currentPassword: 'Mot de passe incorrect' }
      onChanged()
    },
  )

  return (
    <AccountForm
      submitLabel="Enregistrer le mot de passe"
      formError={formError}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      {hasPassword && (
        <PasswordField
          {...field('currentPassword')}
          label="Mot de passe actuel"
          placeholder="Votre mot de passe"
          autoComplete="current-password"
          autoFocus
        />
      )}
      <NewPasswordField
        {...field('newPassword')}
        label="Nouveau mot de passe"
        personalInfo={personalInfo}
        autoFocus={!hasPassword}
      />
    </AccountForm>
  )
}
