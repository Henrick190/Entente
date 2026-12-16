import { authClient } from '../authClient'
import { EmailRequestPage } from './EmailRequestPage'

export function ConfirmationExpiredPage() {
  return (
    <EmailRequestPage
      title="Ce lien a expiré"
      intro="Un lien de confirmation est valable une heure. Demandez-en un nouveau pour activer votre page."
      submitLabel="Recevoir un nouveau lien"
      sendEmail={authClient.sendConfirmationEmail}
      sentIntro={(email) => (
        <>Si un compte attend d’être confirmé pour {email}, un nouveau lien vient de partir.</>
      )}
    />
  )
}
