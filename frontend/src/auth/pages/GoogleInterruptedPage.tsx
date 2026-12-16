import { Link, useNavigate } from 'react-router'
import { SECONDARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { SplitLayout } from '../../components/SplitLayout'
import { GoogleButton } from '../GoogleButton'

export function GoogleInterruptedPage() {
  const navigate = useNavigate()

  return (
    <SplitLayout
      title="La connexion avec Google n’a pas abouti"
      intro="Rien n’a été créé ni modifié. Vous pouvez réessayer ou passer par votre e-mail."
    >
      <div className="flex flex-col gap-3">
        <GoogleButton onSuccess={() => navigate('/compte')} onFailure={() => undefined} />
        <Link to="/connexion" className={SECONDARY_BUTTON_CLASS}>
          Utiliser mon e-mail
        </Link>
      </div>
    </SplitLayout>
  )
}
