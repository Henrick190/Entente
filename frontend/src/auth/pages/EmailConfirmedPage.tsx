import { Link } from 'react-router'
import { PRIMARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { SplitLayout } from '../../components/SplitLayout'

// Le bouton mènera aux disponibilités quand cette page existera.
export function EmailConfirmedPage() {
  return (
    <SplitLayout title="Votre adresse est confirmée" intro="Votre page est active. Vous pouvez partager votre lien.">
      <Link to="/compte" className={`${PRIMARY_BUTTON_CLASS} w-full`}>
        Voir mon lien
      </Link>
    </SplitLayout>
  )
}
