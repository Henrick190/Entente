import { useParams } from 'react-router'

export function ProviderPage() {
  const { slug } = useParams<'slug'>()

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{slug}</h1>
      <p className="mt-4 text-ink-muted">Page en construction.</p>
    </main>
  )
}
