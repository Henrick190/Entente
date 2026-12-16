import { Link } from 'react-router'

interface ComingSoonPageProps {
  title: string
}

export function ComingSoonPage({ title }: ComingSoonPageProps) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-4xl font-medium tracking-tight">{title}</h1>
      <p className="mt-4 text-ink-muted">Page en construction.</p>
      <Link to="/" className="mt-4 inline-block text-primary hover:text-primary-hover">
        Retour à l’accueil
      </Link>
    </main>
  )
}
