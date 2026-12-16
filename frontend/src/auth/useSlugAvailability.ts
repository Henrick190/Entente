import { useEffect, useState } from 'react'
import { authClient, type SlugCheck } from './authClient'

const TYPING_DELAY_MS = 400

type Availability = { status: 'idle' | 'checking' | 'available' } | { status: 'taken'; suggestions: string[] }

/** Vérifie que l'adresse est libre pendant la saisie. Passer null pour ne rien vérifier. */
export function useSlugAvailability(slug: string | null): Availability {
  const [result, setResult] = useState<{ slug: string; check: SlugCheck | null } | null>(null)

  useEffect(() => {
    if (slug === null) return
    let isStale = false
    const timer = setTimeout(async () => {
      // En cas d'échec, on ne dit rien : l'envoi du formulaire refait la vérification.
      const check = await authClient.checkSlug(slug).catch(() => null)
      if (!isStale) setResult({ slug, check })
    }, TYPING_DELAY_MS)

    return () => {
      isStale = true
      clearTimeout(timer)
    }
  }, [slug])

  if (slug === null) return { status: 'idle' }
  if (result?.slug !== slug) return { status: 'checking' }
  if (!result.check) return { status: 'idle' }
  return result.check.isAvailable
    ? { status: 'available' }
    : { status: 'taken', suggestions: result.check.suggestions }
}
