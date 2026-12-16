import { useEffect, useRef, useState } from 'react'
import {
  acceptSlot,
  CLIENT_FREE,
  DAY_END,
  DAY_START,
  INITIAL_NEGOTIATION,
  PROVIDER_FREE,
  refuseSlot,
  type DemoNegotiation,
  type TimeRange,
} from './demoNegotiation'

const AUTOPLAY_DELAY_MS = 1800
const HOUR_WIDTH = 100 / (DAY_END - DAY_START)
const AXIS_HOURS = [9, 11, 13, 15]

const BADGES: Record<DemoNegotiation['status'], { label: string; className: string }> = {
  pending: { label: 'En attente', className: 'bg-pending-bg text-pending-text' },
  confirmed: { label: 'Confirmé', className: 'bg-confirmed-bg text-confirmed-text' },
  choice: { label: 'Refusé', className: 'bg-refused-bg text-refused-text' },
}

const BUTTON_CLASS =
  'min-h-11 cursor-pointer rounded-md border border-line bg-surface px-5 font-medium transition-[background-color,border-color,scale] duration-150 ease-soft hover:border-primary hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary active:scale-[0.97] motion-reduce:transition-none'

function formatHour(hour: number): string {
  return `${hour}:00`
}

function getMessage({ slot, refused, status }: DemoNegotiation): string {
  if (status === 'confirmed') return `C’est d’accord pour jeudi à ${formatHour(slot)}`
  if (status === 'choice') {
    return 'Trois propositions refusées : Entente vous laisse choisir parmi plusieurs créneaux'
  }
  const lastRefused = refused.at(-1)
  return lastRefused === undefined
    ? `Léa demande jeudi à ${formatHour(slot)}`
    : `Vous refusez ${formatHour(lastRefused)}, Entente propose ${formatHour(slot)}`
}

interface AvailabilityRowProps {
  name: string
  ranges: readonly TimeRange[]
}

function AvailabilityRow({ name, ranges }: AvailabilityRowProps) {
  return (
    <div className="relative h-18">
      {ranges.map(([start, end]) => (
        <div
          key={start}
          className="absolute inset-y-0 bg-primary-soft"
          style={{ left: `${(start - DAY_START) * HOUR_WIDTH}%`, width: `${(end - start) * HOUR_WIDTH}%` }}
        />
      ))}
      <span className="absolute top-6 left-[clamp(4px,1.25vw,16px)] text-sm/6 font-medium">{name}</span>
    </div>
  )
}

export function NegotiationDemo() {
  const [negotiation, setNegotiation] = useState(INITIAL_NEGOTIATION)
  const sectionRef = useRef<HTMLElement>(null)
  const autoplayTimer = useRef<number | undefined>(undefined)
  const hasInteracted = useRef(false)

  // Joue le premier refus quand la démo devient visible, sauf si le visiteur a déjà pris la main.
  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        if (hasInteracted.current) return
        autoplayTimer.current = window.setTimeout(() => setNegotiation(refuseSlot), AUTOPLAY_DELAY_MS)
      },
      { threshold: 0.6 },
    )
    observer.observe(section)

    return () => {
      observer.disconnect()
      window.clearTimeout(autoplayTimer.current)
    }
  }, [])

  function stopAutoplay() {
    hasInteracted.current = true
    window.clearTimeout(autoplayTimer.current)
  }

  const { slot, refused, status } = negotiation
  const badge = BADGES[status]
  const message = getMessage(negotiation)

  return (
    <section
      ref={sectionRef}
      aria-label="Essayer la négociation"
      onMouseEnter={stopAutoplay}
      onFocus={stopAutoplay}
      className="border-t border-line pt-12 pb-14 lg:pt-16 lg:pb-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div
          aria-live="polite"
          className="flex min-h-30 min-w-0 flex-[1_1_320px] flex-col items-start justify-end gap-3"
        >
          <span className={`rounded-md px-2 py-0.5 text-sm/6 font-medium ${badge.className}`}>{badge.label}</span>
          {/* La clé relance l'animation d'entrée à chaque nouveau message. */}
          <p
            key={message}
            className="max-w-140 animate-rise text-xl/tight font-medium text-balance tabular-nums motion-reduce:animate-none lg:text-[28px]/tight lg:tracking-[-0.01em]"
          >
            {message}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {status === 'pending' ? (
            <>
              <button type="button" className={BUTTON_CLASS} onClick={() => setNegotiation(refuseSlot)}>
                Refuser
              </button>
              <button type="button" className={BUTTON_CLASS} onClick={() => setNegotiation(acceptSlot)}>
                Accepter
              </button>
            </>
          ) : (
            <button type="button" className={BUTTON_CLASS} onClick={() => setNegotiation(INITIAL_NEGOTIATION)}>
              Recommencer
            </button>
          )}
        </div>
      </div>

      <div className="relative mt-10 flex flex-col gap-2 overflow-hidden rounded-md bg-surface">
        <AvailabilityRow name="Vous" ranges={PROVIDER_FREE} />
        <AvailabilityRow name="Léa" ranges={CLIENT_FREE} />
        {refused.map((hour) => (
          <div
            key={hour}
            className="absolute inset-y-0 animate-fade rounded-md border border-dashed border-ink-muted motion-reduce:animate-none"
            style={{ left: `${(hour - DAY_START) * HOUR_WIDTH}%`, width: `${HOUR_WIDTH}%` }}
          />
        ))}
        <div
          className={`absolute inset-y-0 left-0 flex items-center justify-center rounded-md bg-primary text-[clamp(13px,1.4vw,16px)] font-medium text-surface tabular-nums transition-[transform,opacity] duration-900 ease-soft motion-reduce:transition-none ${status === 'choice' ? 'opacity-0' : ''}`}
          style={{ width: `${HOUR_WIDTH}%`, transform: `translateX(${(slot - DAY_START) * 100}%)` }}
        >
          {formatHour(slot)}
        </div>
      </div>

      <div aria-hidden="true" className="mt-2 grid grid-cols-4 text-sm text-ink-muted tabular-nums">
        {AXIS_HOURS.map((hour) => (
          <span key={hour}>{formatHour(hour)}</span>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-muted">
        Exemple fictif. En vert clair, les heures libres de chacun&nbsp;; en pointillé, les créneaux refusés.
      </p>
    </section>
  )
}
