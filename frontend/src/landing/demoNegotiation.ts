/** Plage libre, en heures pleines : [début, fin]. */
export type TimeRange = readonly [start: number, end: number]

export interface DemoNegotiation {
  /** Heure de début du créneau en discussion. */
  slot: number
  refused: readonly number[]
  status: 'pending' | 'confirmed' | 'choice'
}

export const DAY_START = 9
export const DAY_END = 17
const REQUESTED_HOUR = 15
const MAX_COUNTER_PROPOSALS = 3

export const PROVIDER_FREE: readonly TimeRange[] = [[10, 13], [15, 17]]
export const CLIENT_FREE: readonly TimeRange[] = [[10, 14], [15, 16]]

export const INITIAL_NEGOTIATION: DemoNegotiation = {
  slot: REQUESTED_HOUR,
  refused: [],
  status: 'pending',
}

function isFree(ranges: readonly TimeRange[], hour: number): boolean {
  return ranges.some(([start, end]) => hour >= start && hour + 1 <= end)
}

/** Créneau commun le plus proche de la demande, hors créneaux déjà refusés. */
export function findNextSlot(
  provider: readonly TimeRange[],
  client: readonly TimeRange[],
  requested: number,
  refused: readonly number[],
): number | undefined {
  const hours = Array.from({ length: DAY_END - DAY_START }, (_, i) => DAY_START + i)

  return hours
    .filter((hour) => isFree(provider, hour) && isFree(client, hour) && !refused.includes(hour))
    .sort((a, b) => Math.abs(a - requested) - Math.abs(b - requested))[0]
}

export function refuseSlot(negotiation: DemoNegotiation): DemoNegotiation {
  if (negotiation.status !== 'pending') return negotiation

  const refused = [...negotiation.refused, negotiation.slot]
  // Le premier refus porte sur la demande du client, pas sur une contre-proposition.
  const refusedCounterProposals = refused.length - 1
  const next =
    refusedCounterProposals >= MAX_COUNTER_PROPOSALS
      ? undefined
      : findNextSlot(PROVIDER_FREE, CLIENT_FREE, REQUESTED_HOUR, refused)

  return next === undefined
    ? { ...negotiation, refused, status: 'choice' }
    : { slot: next, refused, status: 'pending' }
}

export function acceptSlot(negotiation: DemoNegotiation): DemoNegotiation {
  return negotiation.status === 'pending' ? { ...negotiation, status: 'confirmed' } : negotiation
}
