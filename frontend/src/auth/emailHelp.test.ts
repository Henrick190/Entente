import { describe, expect, it } from 'vitest'
import { getEmailFromState, getMailbox, suggestEmail } from './emailHelp'

describe('suggestEmail', () => {
  it.each([
    ['marie@gmial.com', 'marie@gmail.com'],
    ['marie@gmail.co', 'marie@gmail.com'],
    ['marie@gmail.fr', 'marie@gmail.com'],
    ['marie@hotmal.fr', 'marie@hotmail.fr'],
    ['Marie@Orangee.fr', 'marie@orange.fr'],
  ])('corrige %s', (typed, expected) => {
    expect(suggestEmail(typed)).toBe(expected)
  })

  it.each(['marie@gmail.com', 'marie@free.fr', 'marie@mon-salon.fr', 'marie@', 'marie', ''])(
    'ne propose rien pour « %s »',
    (typed) => {
      expect(suggestEmail(typed)).toBeNull()
    },
  )
})

describe('getMailbox', () => {
  it('reconnaît les messageries courantes', () => {
    expect(getMailbox('marie@gmail.com')?.name).toBe('Gmail')
    expect(getMailbox('marie@hotmail.fr')?.name).toBe('Outlook')
  })

  it('ne devine pas les autres', () => {
    expect(getMailbox('marie@mon-salon.fr')).toBeNull()
    expect(getMailbox('marie')).toBeNull()
  })
})

describe('getEmailFromState', () => {
  it('ignore un état absent ou mal formé', () => {
    expect(getEmailFromState(null)).toBe('')
    expect(getEmailFromState({ email: 3 })).toBe('')
    expect(getEmailFromState({ email: 'marie@exemple.fr' })).toBe('marie@exemple.fr')
  })
})
