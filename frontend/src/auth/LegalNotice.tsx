import { Link } from 'react-router'
import { FOCUS_CLASS } from '../components/buttonStyles'

const LINK_CLASS = `text-ink underline underline-offset-2 hover:text-primary ${FOCUS_CLASS}`

export function LegalNotice() {
  return (
    <p className="mt-6 text-sm text-ink-muted">
      En créant un compte, vous acceptez les{' '}
      <Link to="/conditions-generales" className={LINK_CLASS}>
        conditions générales d’utilisation
      </Link>{' '}
      et la{' '}
      <Link to="/confidentialite" className={LINK_CLASS}>
        politique de confidentialité
      </Link>
      .
    </p>
  )
}
