export const FOCUS_CLASS =
  'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary'

const BASE_CLASS = `inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-md px-5 font-medium transition-[background-color,border-color,scale] duration-150 ease-soft active:scale-[0.98] disabled:cursor-default disabled:active:scale-100 motion-reduce:transition-none ${FOCUS_CLASS}`

/** Un seul bouton principal par écran. */
export const PRIMARY_BUTTON_CLASS = `${BASE_CLASS} bg-primary text-surface hover:bg-primary-hover`

export const SECONDARY_BUTTON_CLASS = `${BASE_CLASS} border border-line bg-surface hover:border-primary hover:bg-primary-soft disabled:border-line disabled:bg-background disabled:text-ink-muted`

export const QUIET_LINK_CLASS = `inline-flex min-h-11 cursor-pointer items-center text-ink-muted underline-offset-4 hover:text-ink hover:underline ${FOCUS_CLASS}`
