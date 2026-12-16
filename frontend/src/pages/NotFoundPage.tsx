import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Page introuvable</h1>
      <Link to="/" className="mt-4 inline-block text-primary hover:text-primary-hover">
        Retour à l’accueil
      </Link>
    </main>
  )
}
