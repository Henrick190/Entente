import { describe, expect, it } from 'vitest'
import { acceptSlot, findNextSlot, INITIAL_NEGOTIATION, refuseSlot } from './demoNegotiation'

describe('findNextSlot', () => {
  it('choisit le créneau commun le plus proche de la demande', () => {
    expect(findNextSlot([[9, 12], [14, 17]], [[10, 16]], 14, [14])).toBe(15)
  })

  it('ignore un créneau libre pour une seule personne', () => {
    expect(findNextSlot([[9, 12]], [[11, 17]], 15, [])).toBe(11)
  })

  it('ne propose pas un créneau qui dépasse la plage libre', () => {
    expect(findNextSlot([[9, 10]], [[9, 17]], 10, [])).toBe(9)
  })

  it('ne renvoie rien sans créneau commun', () => {
    expect(findNextSlot([[9, 11]], [[14, 17]], 14, [])).toBeUndefined()
  })
})

describe('négociation de la démo', () => {
  it('contre-propose trois fois, puis laisse le choix', () => {
    const first = refuseSlot(INITIAL_NEGOTIATION)
    const second = refuseSlot(first)
    const third = refuseSlot(second)
    const last = refuseSlot(third)

    expect([first.slot, second.slot, third.slot]).toEqual([12, 11, 10])
    expect(third.status).toBe('pending')
    expect(last).toMatchObject({ status: 'choice', refused: [15, 12, 11, 10] })
  })

  it('confirme le créneau en cours', () => {
    expect(acceptSlot(refuseSlot(INITIAL_NEGOTIATION))).toMatchObject({ slot: 12, status: 'confirmed' })
  })

  it('ne change plus une négociation terminée', () => {
    const confirmed = acceptSlot(INITIAL_NEGOTIATION)

    expect(refuseSlot(confirmed)).toBe(confirmed)
    expect(acceptSlot(confirmed)).toBe(confirmed)
  })
})
