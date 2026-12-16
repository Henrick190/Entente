import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'

/** Remonte en haut de page à chaque navigation et annonce la nouvelle page aux lecteurs d'écran. */
export function RootLayout() {
  const { pathname } = useLocation()
  const announcerRef = useRef<HTMLParagraphElement>(null)
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    if (announcerRef.current) announcerRef.current.textContent = document.title
  }, [pathname])

  return (
    <>
      <p ref={announcerRef} aria-live="polite" className="sr-only" />
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
