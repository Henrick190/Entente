import { Link } from 'react-router'
import { NegotiationDemo } from '../landing/NegotiationDemo'

const STEPS = [
  {
    title: 'Partagez votre lien',
    text: 'Vous indiquez vos disponibilités. Vos clients choisissent un créneau, sans créer de compte.',
  },
  {
    title: 'Acceptez ou refusez',
    text: 'Chaque demande arrive par e-mail. Vous répondez directement depuis le message.',
  },
  {
    title: 'Entente cherche l’accord',
    text: 'Après un refus, un nouveau créneau est proposé selon les disponibilités et les préférences de chacun.',
  },
]

const LEGAL_LINKS = [
  { to: '/mentions-legales', label: 'Mentions légales' },
  { to: '/conditions-generales', label: 'Conditions générales d’utilisation' },
  { to: '/confidentialite', label: 'Politique de confidentialité' },
  { to: '/cookies', label: 'Cookies' },
]

const FOCUS_CLASS = 'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary'
const QUIET_LINK_CLASS = `inline-flex min-h-11 items-center text-ink-muted underline-offset-4 hover:text-ink hover:underline ${FOCUS_CLASS}`

export function HomePage() {
  return (
    <div className="mx-auto flex min-h-svh max-w-280 flex-col px-6">
      <header className="flex items-center justify-between gap-4 py-8">
        <span className="text-xl font-medium">Entente</span>
        <Link to="/connexion" className={QUIET_LINK_CLASS}>
          Se connecter
        </Link>
      </header>

      <main className="flex-1">
        <section className="flex flex-wrap items-end justify-between gap-x-16 gap-y-10 pt-14 pb-12 lg:pt-24 lg:pb-16">
          <h1 className="max-w-165 min-w-0 flex-[1_1_480px] text-[clamp(36px,4.8vw,56px)] leading-[1.05] font-medium tracking-[-0.03em] text-balance">
            <span className="inline-block">Un créneau refusé,</span>{' '}
            <span className="inline-block">un autre proposé</span>
          </h1>
          <div className="flex max-w-105 min-w-0 flex-[1_1_300px] flex-col items-start gap-8">
            <p className="text-lg/normal text-ink-muted">
              Vos clients réservent depuis votre lien. Si le créneau ne vous va pas, Entente en cherche un qui convient
              aux deux, jusqu’à l’accord.
            </p>
            <Link
              to="/inscription"
              className={`group inline-flex min-h-12 items-center gap-3 rounded-md bg-primary px-6 font-medium text-surface transition-[background-color,scale] duration-150 ease-soft hover:bg-primary-hover active:scale-[0.97] motion-reduce:transition-none ${FOCUS_CLASS}`}
            >
              Créer ma page
              <svg
                aria-hidden="true"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4.5 transition-transform duration-150 ease-soft group-hover:translate-x-1 motion-reduce:transition-none"
              >
                <path d="M3 9h12M10 4l5 5-5 5" />
              </svg>
            </Link>
          </div>
        </section>

        <NegotiationDemo />

        <section aria-label="Comment ça marche" className="border-t border-line py-14 lg:py-24">
          <ol className="flex flex-col gap-14">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-wrap justify-between gap-x-16 gap-y-2">
                <h2 className="max-w-150 min-w-0 flex-[1_1_480px] text-xl/6 font-medium">
                  <span className="inline-block w-8 text-ink-muted tabular-nums">{index + 1}</span>
                  {step.title}
                </h2>
                <p className="max-w-105 min-w-0 flex-[1_1_300px] text-ink-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line pt-6 pb-8 text-sm text-ink-muted">
        <nav aria-label="Informations légales">
          <ul className="flex flex-wrap gap-x-8">
            {LEGAL_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={QUIET_LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>© {new Date().getFullYear()} Entente</p>
      </footer>
    </div>
  )
}
