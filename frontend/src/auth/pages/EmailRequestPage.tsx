import { useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { PRIMARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { FormAlert } from '../../components/FormAlert'
import { SubmitButton } from '../../components/SubmitButton'
import { useForm } from '../../components/useForm'
import { SplitLayout } from '../../components/SplitLayout'
import { CheckInbox } from '../CheckInbox'
import { EmailField } from '../EmailField'
import { getEmailFromState } from '../emailHelp'
import { validateEmail } from '../validation'

interface EmailRequestPageProps {
  title: string
  intro: string
  submitLabel: string
  sendEmail: (email: string) => Promise<void>
  sentIntro: (email: ReactNode) => ReactNode
}

/** Demander un lien par e-mail, puis inviter à consulter sa boîte. */
export function EmailRequestPage({ title, intro, submitLabel, sendEmail, sentIntro }: EmailRequestPageProps) {
  const { state } = useLocation()
  const [isSent, setIsSent] = useState(false)
  const { values, field, formError, isSubmitting, handleSubmit } = useForm(
    { email: getEmailFromState(state) },
    { email: validateEmail },
    async ({ email }) => {
      await sendEmail(email.trim())
      setIsSent(true)
    },
  )

  if (isSent) {
    return (
      <CheckInbox
        title="Regardez vos e-mails"
        email={values.email}
        intro={sentIntro(<span className="font-medium wrap-anywhere text-ink">{values.email}</span>)}
        onResend={() => sendEmail(values.email.trim())}
        onEditAddress={() => setIsSent(false)}
      />
    )
  }

  return (
    <SplitLayout title={title} intro={intro} headerLink={{ to: '/connexion', label: 'Se connecter', state: { email: values.email } }}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <FormAlert message={formError} />
        <EmailField {...field('email')} />
        <SubmitButton
          label={submitLabel}
          pendingLabel="Envoi…"
          isSubmitting={isSubmitting}
          className={PRIMARY_BUTTON_CLASS}
        />
      </form>
    </SplitLayout>
  )
}
