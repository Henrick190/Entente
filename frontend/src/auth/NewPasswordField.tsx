import { CheckIcon } from '../components/CheckIcon'
import { PasswordField } from '../components/PasswordField'
import type { FieldProps } from '../components/useForm'
import { getPasswordChecks } from './passwordRules'

interface NewPasswordFieldProps extends FieldProps {
  label: string
  autoFocus?: boolean
  /** Nom et e-mail de la personne, à ne pas retrouver dans le mot de passe. */
  personalInfo?: readonly string[]
}

export function NewPasswordField({ personalInfo, ...props }: NewPasswordFieldProps) {
  return (
    <PasswordField
      {...props}
      placeholder="Trois ou quatre mots sans lien"
      autoComplete="new-password"
      hint={
        <ul className="flex flex-col gap-1">
          {getPasswordChecks(props.value, personalInfo).map((check) => (
            <li key={check.label} className={`flex gap-2 ${check.isMet ? 'text-ink' : ''}`}>
              {check.isMet ? (
                <CheckIcon />
              ) : (
                <span aria-hidden="true" className="flex size-4 shrink-0 translate-y-0.5 items-center justify-center">
                  <span className="size-1.5 rounded-full border border-ink-muted" />
                </span>
              )}
              <span>
                {check.label}
                {check.isMet && <span className="sr-only">, règle respectée</span>}
              </span>
            </li>
          ))}
        </ul>
      }
    />
  )
}
