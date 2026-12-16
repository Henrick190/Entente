import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PRIMARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { FormAlert } from '../../components/FormAlert'
import { SubmitButton } from '../../components/SubmitButton'
import { useForm } from '../../components/useForm'
import { authClient } from '../authClient'
import { NewPasswordField } from '../NewPasswordField'
import { SplitLayout } from '../../components/SplitLayout'
import { validateNewPassword } from '../passwordRules'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const [isDone, setIsDone] = useState(false)
  const { field, formError, isSubmitting, handleSubmit } = useForm(
    { password: '' },
    // Le nom et l'e-mail ne sont pas connus ici : le backend les vérifie grâce au jeton.
    { password: (value) => validateNewPassword(value) },
    async ({ password }) => {
      await authClient.resetPassword({ token: searchParams.get('token'), password })
      setIsDone(true)
    },
  )

  if (isDone) {
    return (
      <SplitLayout
        key="done"
        title="Mot de passe modifié"
        intro="Vous pouvez vous connecter avec le nouveau."
        focusTitle
      >
        <Link to="/connexion" className={`${PRIMARY_BUTTON_CLASS} w-full`}>
          Se connecter
        </Link>
      </SplitLayout>
    )
  }

  return (
    <SplitLayout title="Nouveau mot de passe" intro="Il remplacera l’ancien dès que vous l’enregistrez.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <FormAlert message={formError} />
        <NewPasswordField {...field('password')} label="Nouveau mot de passe" />
        <SubmitButton
          label="Enregistrer"
          pendingLabel="Enregistrement…"
          isSubmitting={isSubmitting}
          className={PRIMARY_BUTTON_CLASS}
        />
      </form>
    </SplitLayout>
  )
}
