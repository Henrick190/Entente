import { Link, useLocation, useNavigate } from 'react-router'
import { FOCUS_CLASS, PRIMARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { FormAlert } from '../../components/FormAlert'
import { PasswordField } from '../../components/PasswordField'
import { TextField } from '../../components/TextField'
import { SubmitButton } from '../../components/SubmitButton'
import { useForm } from '../../components/useForm'
import { authClient } from '../authClient'
import { SplitLayout } from '../../components/SplitLayout'
import { getEmailFromState } from '../emailHelp'
import { GoogleButton } from '../GoogleButton'
import { OrDivider } from '../OrDivider'
import { validateCurrentPassword, validateIdentifier } from '../validation'

export function SignInPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { values, field, formError, isSubmitting, handleSubmit } = useForm(
    { identifier: getEmailFromState(state), password: '' },
    { identifier: validateIdentifier, password: validateCurrentPassword },
    async ({ identifier, password }) => {
      const result = await authClient.signIn({ identifier: identifier.trim(), password })
      // Ne pas préciser lequel est faux : cela révélerait quels comptes existent.
      if (result === 'invalid-credentials') return { form: 'Identifiant ou mot de passe incorrect' }
      navigate('/compte')
    },
  )

  return (
    <SplitLayout
      title="Retrouvez vos demandes"
      intro="Connectez-vous pour répondre à vos clients et gérer vos disponibilités."
      headerLink={{ to: '/inscription', label: 'Créer ma page' }}
    >
      <GoogleButton
        onSuccess={() => navigate('/compte')}
        onFailure={() => navigate('/connexion/google-interrompu')}
      />
      <OrDivider />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <FormAlert message={formError} />
        <TextField
          {...field('identifier')}
          label="E-mail ou nom d’utilisateur"
          placeholder="marie@exemple.fr"
          autoComplete="username"
        />
        <PasswordField
          {...field('password')}
          label="Mot de passe"
          placeholder="Votre mot de passe"
          autoComplete="current-password"
          labelAside={
            <Link
              to="/mot-de-passe/oublie"
              state={{ email: values.identifier.includes('@') ? values.identifier : '' }}
              className={`text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline ${FOCUS_CLASS}`}
            >
              Mot de passe oublié
            </Link>
          }
        />
        <SubmitButton
          label="Se connecter"
          pendingLabel="Connexion…"
          isSubmitting={isSubmitting}
          className={PRIMARY_BUTTON_CLASS}
        />
      </form>
    </SplitLayout>
  )
}
