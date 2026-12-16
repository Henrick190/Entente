import { useState } from 'react'
import { useNavigate } from 'react-router'
import { PRIMARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { FormAlert } from '../../components/FormAlert'
import { SubmitButton } from '../../components/SubmitButton'
import { useForm } from '../../components/useForm'
import { authClient } from '../authClient'
import { SplitLayout } from '../../components/SplitLayout'
import { CheckInbox } from '../CheckInbox'
import { EmailField } from '../EmailField'
import { GoogleButton } from '../GoogleButton'
import { LegalNotice } from '../LegalNotice'
import { NewPasswordField } from '../NewPasswordField'
import { OrDivider } from '../OrDivider'
import { validateNewPassword } from '../passwordRules'
import { toSlug, validateSlug } from '../slug'
import { SlugField } from '../SlugField'
import { validateEmail } from '../validation'

export function SignUpPage() {
  const navigate = useNavigate()
  const [isSent, setIsSent] = useState(false)
  const { values, field, formError, isSubmitting, handleSubmit } = useForm(
    { slug: '', email: '', password: '' },
    {
      slug: validateSlug,
      email: validateEmail,
      password: (value, { slug, email }) => validateNewPassword(value, [slug, email]),
    },
    async ({ slug, email, password }) => {
      const result = await authClient.signUp({ slug: toSlug(slug), email: email.trim(), password })
      if (result === 'slug-taken') return { slug: 'Ce nom est déjà pris, choisissez-en un autre' }
      setIsSent(true)
    },
  )

  if (isSent) {
    return (
      <CheckInbox
        title="Vérifiez votre boîte mail"
        email={values.email}
        intro={
          <>
            Un lien de confirmation vient de partir vers{' '}
            <span className="font-medium wrap-anywhere text-ink">{values.email}</span>. Ouvrez-le dans l’heure pour
            activer votre page.
          </>
        }
        onResend={() => authClient.sendConfirmationEmail(values.email)}
        onEditAddress={() => setIsSent(false)}
      />
    )
  }

  return (
    <SplitLayout
      title="Créez votre page"
      intro="Votre nom d’utilisateur est aussi votre lien : partagez-le, et vos clients peuvent vous demander un rendez-vous."
      headerLink={{ to: '/connexion', label: 'Se connecter', state: { email: values.email } }}
    >
      <GoogleButton
        onSuccess={() => navigate('/inscription/nom')}
        onFailure={() => navigate('/connexion/google-interrompu')}
      />
      <OrDivider />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <FormAlert message={formError} />
        <SlugField {...field('slug')} />
        <EmailField {...field('email')} />
        <NewPasswordField
          {...field('password')}
          label="Mot de passe"
          personalInfo={[values.slug, values.email]}
        />
        <SubmitButton
          label="Créer mon compte"
          pendingLabel="Création du compte…"
          isSubmitting={isSubmitting}
          className={PRIMARY_BUTTON_CLASS}
        />
      </form>
      <LegalNotice />
    </SplitLayout>
  )
}
