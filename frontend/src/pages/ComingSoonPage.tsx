import { Link } from 'react-router'
import { SplitLayout } from '../components/SplitLayout'
import { SECONDARY_BUTTON_CLASS } from '../components/buttonStyles'

interface ComingSoonPageProps {
  title: string
}

export function ComingSoonPage({ title }: ComingSoonPageProps) {
  return (
    <SplitLayout title={title} intro="Cette page est en cours de rédaction.">
      <Link to="/" className={`${SECONDARY_BUTTON_CLASS} w-full`}>
        Retour à l’accueil
      </Link>
    </SplitLayout>
  )
}
