import { Link } from 'react-router'
import { PRIMARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { SplitLayout } from '../../components/SplitLayout'

export function ResetLinkExpiredPage() {
  return (
    <SplitLayout
      title="Ce lien ne marche plus"
      intro="Il a déjà servi, ou il date de plus d’une heure. Votre mot de passe n’a pas changé."
      headerLink={{ to: '/connexion', label: 'Se connecter' }}
    >
      <Link to="/mot-de-passe/oublie" className={`${PRIMARY_BUTTON_CLASS} w-full`}>
        Demander un nouveau lien
      </Link>
    </SplitLayout>
  )
}
