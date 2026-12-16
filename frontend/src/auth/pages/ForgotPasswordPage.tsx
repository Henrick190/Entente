import { authClient } from '../authClient'
import { EmailRequestPage } from './EmailRequestPage'

export function ForgotPasswordPage() {
  return (
    <EmailRequestPage
      title="Mot de passe oublié"
      intro="Indiquez l’e-mail de votre compte. Vous recevrez un lien pour choisir un nouveau mot de passe."
      submitLabel="Recevoir le lien"
      sendEmail={authClient.sendPasswordResetEmail}
      // « Si un compte existe » : ne jamais révéler qui est inscrit.
      sentIntro={(email) => <>Si un compte existe pour {email}, un lien vient de partir. Il est valable une heure.</>}
    />
  )
}
