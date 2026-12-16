import { describe, expect, it } from 'vitest'
import { routes } from '../routes'
import { formatSlugInput, getNextSlugChangeDate, RESERVED_SLUGS, suggestSlugs, toSlug, validateSlug } from './slug'

describe('toSlug', () => {
  it('retire les accents, les majuscules et les caractères spéciaux', () => {
    expect(toSlug('Hélène & Fils ')).toBe('helene-fils')
  })

  it('garde le tiret final pendant la saisie seulement', () => {
    expect(formatSlugInput('marie-')).toBe('marie-')
    expect(toSlug('marie-')).toBe('marie')
  })

  it('limite la longueur', () => {
    expect(toSlug('a'.repeat(50))).toHaveLength(30)
  })
})

describe('validateSlug', () => {
  it('accepte une adresse correcte', () => {
    expect(validateSlug('marie-dupont')).toBe('')
  })

  it.each(['', 'ab', 'a-', 'Compte', 'mot-de-passe'])('refuse « %s »', (value) => {
    expect(validateSlug(value)).not.toBe('')
  })
})

describe('suggestSlugs', () => {
  it('propose des adresses valides, même à la longueur maximale', () => {
    for (const slug of ['marie', 'a'.repeat(30)]) {
      const suggestions = suggestSlugs(slug)
      expect(new Set(suggestions).size).toBe(3)
      expect(suggestions.map(validateSlug)).toEqual(['', '', ''])
      expect(suggestions.map(toSlug)).toEqual(suggestions)
    }
  })
})

describe('RESERVED_SLUGS', () => {
  it('contient le premier segment de toutes les routes du site', () => {
    const segments = routes
      .map((route) => route.path?.split('/')[1])
      .filter((segment): segment is string => Boolean(segment) && !segment?.startsWith(':'))

    expect(RESERVED_SLUGS).toEqual(expect.arrayContaining(segments))
  })
})

describe('getNextSlugChangeDate', () => {
  const changedAt = new Date('2026-12-01T10:00:00Z')

  it('autorise le premier changement', () => {
    expect(getNextSlugChangeDate(null, changedAt)).toBeNull()
  })

  it('bloque pendant 30 jours', () => {
    expect(getNextSlugChangeDate(changedAt, new Date('2026-12-31T09:59:59Z'))).toEqual(
      new Date('2026-12-31T10:00:00Z'),
    )
  })

  it('autorise de nouveau au bout de 30 jours', () => {
    expect(getNextSlugChangeDate(changedAt, new Date('2026-12-31T10:00:00Z'))).toBeNull()
  })
})
