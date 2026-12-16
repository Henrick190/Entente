import { Link } from 'react-router'
import { SplitLayout } from '../components/SplitLayout'
import { PRIMARY_BUTTON_CLASS } from '../components/buttonStyles'

export function NotFoundPage() {
  return (
    <SplitLayout
      title="Page introuvable"
      intro="Vérifiez l’adresse. Si un prestataire vous a donné ce lien, demandez-lui de vous le renvoyer."
    >
      <Link to="/" className={`${PRIMARY_BUTTON_CLASS} w-full`}>
        Retour à l’accueil
      </Link>
    </SplitLayout>
  )
}
