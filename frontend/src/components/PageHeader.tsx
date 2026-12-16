import { Link } from 'react-router'
import { FOCUS_CLASS, QUIET_LINK_CLASS } from './buttonStyles'
import { Logo } from './Logo'

export interface HeaderLink {
  to: string
  label: string
  /** Données transmises à la page suivante, sans passer par l'URL. */
  state?: { email: string }
}

export function PageHeader({ link }: { link?: HeaderLink }) {
  return (
    <header className="flex items-center justify-between gap-4 py-8">
      <Link to="/" className={`inline-flex min-h-11 items-center ${FOCUS_CLASS}`}>
        <Logo />
      </Link>
      {link && (
        <Link to={link.to} state={link.state} className={QUIET_LINK_CLASS}>
          {link.label}
        </Link>
      )}
    </header>
  )
}
