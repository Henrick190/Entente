import { FOCUS_CLASS } from '../components/buttonStyles'
import { TextField } from '../components/TextField'
import type { FieldProps } from '../components/useForm'
import { suggestEmail } from './emailHelp'

interface EmailFieldProps extends FieldProps {
  label?: string
  autoFocus?: boolean
}

export function EmailField({ label = 'E-mail', onChange, ...props }: EmailFieldProps) {
  const suggestion = suggestEmail(props.value)

  return (
    <TextField
      {...props}
      label={label}
      placeholder="marie@exemple.fr"
      type="email"
      autoComplete="email"
      onChange={onChange}
      note={
        suggestion && (
          <p role="status" className="text-sm text-ink-muted">
            Vouliez-vous écrire{' '}
            <button
              type="button"
              onClick={() => onChange(suggestion)}
              className={`cursor-pointer font-medium wrap-anywhere text-primary underline underline-offset-2 hover:text-primary-hover ${FOCUS_CLASS}`}
            >
              {suggestion}
            </button>
            &nbsp;?
          </p>
        )
      }
    />
  )
}
