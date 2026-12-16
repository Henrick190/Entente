import { CheckIcon } from '../components/CheckIcon'
import { FOCUS_CLASS } from '../components/buttonStyles'
import { TextField } from '../components/TextField'
import type { FieldProps } from '../components/useForm'
import { formatSlugInput, SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, toSlug, validateSlug } from './slug'
import { useSlugAvailability } from './useSlugAvailability'

const FORMAT_HINT = `${SLUG_MIN_LENGTH} à ${SLUG_MAX_LENGTH} lettres, chiffres ou tirets`

interface SlugFieldProps extends FieldProps {
  label?: string
  placeholder?: string
  autoFocus?: boolean
  /** Phrase affichée tant que le champ est vide. */
  intro?: string
  /** Adresse actuelle du compte : inutile de vérifier si elle est libre. */
  currentSlug?: string
}

export function SlugField({
  label = 'Nom d’utilisateur',
  placeholder = 'marie-dupont',
  intro = 'Ce sera aussi le lien de votre page, à donner à vos clients.',
  currentSlug,
  error,
  onChange,
  ...props
}: SlugFieldProps) {
  const slug = toSlug(props.value)
  const canCheck = !validateSlug(slug) && slug !== currentSlug
  const availability = useSlugAvailability(canCheck ? slug : null)
  const isTaken = availability.status === 'taken'
  const address = (
    <span className="font-medium wrap-anywhere text-ink">
      {window.location.host}/{slug}
    </span>
  )

  return (
    <TextField
      {...props}
      label={label}
      placeholder={placeholder}
      autoComplete="username"
      error={error ?? (isTaken ? 'Ce nom est déjà pris' : undefined)}
      onChange={(value) => onChange(formatSlugInput(value))}
      hint={
        <span role="status">
          {!slug && `${intro} ${FORMAT_HINT}.`}
          {isTaken && FORMAT_HINT}
          {slug && availability.status === 'available' && (
            <span className="flex gap-2">
              <CheckIcon />
              <span>Votre lien {address} est disponible</span>
            </span>
          )}
          {slug && availability.status === 'checking' && <>Vérification de {address}…</>}
          {slug && availability.status === 'idle' && <>Votre lien sera {address}</>}
        </span>
      }
      note={
        isTaken && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-muted">Libres&nbsp;:</span>
            {availability.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onChange(suggestion)}
                className={`min-h-9 cursor-pointer rounded-md border border-line bg-surface px-3 font-medium hover:border-primary hover:bg-primary-soft ${FOCUS_CLASS}`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )
      }
    />
  )
}
