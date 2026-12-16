import { useEffect, useRef, type ReactNode } from 'react'
import { PageHeader, type HeaderLink } from './PageHeader'
import { useDocumentTitle } from './useDocumentTitle'

interface SplitLayoutProps {
  title: string
  intro: ReactNode
  headerLink?: HeaderLink
  /** À activer quand l'écran en remplace un autre sans changer de page, pour les lecteurs d'écran. */
  focusTitle?: boolean
  children: ReactNode
}

export function SplitLayout({ title, intro, headerLink, focusTitle = false, children }: SplitLayoutProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useDocumentTitle(title)

  useEffect(() => {
    if (focusTitle) titleRef.current?.focus()
  }, [focusTitle])

  return (
    <div className="mx-auto min-h-svh max-w-280 px-6">
      <PageHeader link={headerLink} />
      <main className="flex flex-wrap items-start justify-between gap-x-16 gap-y-10 pt-8 pb-20 lg:pt-20">
        <div className="max-w-120 min-w-0 flex-[1_1_400px]">
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="text-[clamp(36px,4.4vw,48px)] leading-[1.05] font-medium tracking-[-0.03em] text-balance outline-none"
          >
            {title}
          </h1>
          <p className="mt-6 max-w-100 text-lg/normal text-ink-muted">{intro}</p>
        </div>
        <div className="max-w-105 min-w-0 flex-[1_1_300px]">{children}</div>
      </main>
    </div>
  )
}
