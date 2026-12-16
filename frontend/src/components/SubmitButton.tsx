interface SubmitButtonProps {
  label: string
  pendingLabel: string
  isSubmitting: boolean
  className: string
}

/** Reste focalisable pendant l'envoi : `useForm` ignore déjà les doubles clics. */
export function SubmitButton({ label, pendingLabel, isSubmitting, className }: SubmitButtonProps) {
  return (
    <button type="submit" aria-disabled={isSubmitting} className={className}>
      {isSubmitting && (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-4 animate-spin motion-reduce:animate-none"
        >
          <path d="M14 8a6 6 0 1 1-6-6" />
        </svg>
      )}
      {isSubmitting ? pendingLabel : label}
    </button>
  )
}
