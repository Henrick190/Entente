import { describe, expect, it } from 'vitest'
import { getPasswordChecks, validateNewPassword } from './passwordRules'

describe('validateNewPassword', () => {
  it.each(['cheval-lampe-nuage', 'trois vélos dans la neige', 'kT9#vQ2m!xLp', 'studio defense tulipe'])(
    'accepte « %s »',
    (password) => {
      expect(validateNewPassword(password)).toBe('')
    },
  )

  it.each(['', 'kT9#vQ2m!xL', 'é'.repeat(129)])('refuse une longueur incorrecte (%#)', (password) => {
    expect(validateNewPassword(password)).not.toBe('')
  })

  it.each([
    'Motdepasse123!',
    'M0tdep@sse2026',
    'azertyuiop123',
    'Azerty123456!',
    '123456789012',
    'aaaaaaaaaaaaaa',
    'lulululululu',
    'abcdefghijkl',
    'Soleil2026!!!',
    'passwordpassword',
  ])('refuse « %s », trop facile à deviner', (password) => {
    expect(validateNewPassword(password)).toMatch(/facile à deviner/)
  })

  it('refuse le nom et l’e-mail, même avec des accents ou des majuscules', () => {
    const personalInfo = ['helene-martin', 'contact.salon@exemple.fr']

    expect(validateNewPassword('tulipe-Hélène-vélo', personalInfo)).toMatch(/votre nom/)
    expect(validateNewPassword('tulipe-salon-velo', personalInfo)).toMatch(/votre nom/)
    expect(validateNewPassword('tulipe-camion-velo', personalInfo)).toBe('')
  })

  it('ignore les morceaux de nom trop courts', () => {
    expect(validateNewPassword('leopard-camion-velo', ['leo-roy'])).toBe('')
  })
})

describe('getPasswordChecks', () => {
  it('ne valide aucune règle quand le champ est vide', () => {
    expect(getPasswordChecks('', ['marie']).every((check) => !check.isMet)).toBe(true)
  })
})
