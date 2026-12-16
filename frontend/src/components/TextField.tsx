import { useId, type HTMLInputAutoCompleteAttribute, type KeyboardEvent, type ReactNode } from 'react'
import type { FieldProps } from './useForm'
import { ErrorIcon } from './ErrorIcon'

export interface TextFieldProps extends FieldProps {
  label: string
  /** Exemple de valeur. Ne remplace jamais le libellé, qui reste visible pendant la saisie. */
  placeholder: string
  type?: 'text' | 'email' | 'password'
  autoComplete?: HTMLInputAutoCompleteAttribute
  autoFocus?: boolean
  hint?: ReactNode
  /** Élément aligné à droite du libellé, par exemple un lien d'aide. */
  labelAside?: ReactNode
  /** Élément placé dans le champ, à droite. */
  trailing?: ReactNode
  /** Aide ponctuelle affichée sous le champ, par exemple une suggestion. */
  note?: ReactNode
  onKey?: (event: KeyboardEvent<HTMLInputElement>) => void
}

export function TextField({
  label,
  placeholder,
  name,
  value,
  error,
  onChange,
  onBlur,
  type = 'text',
  autoComplete,
  autoFocus,
  hint,
  labelAside,
  trailing,
  note,
  onKey,
}: TextFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ')

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          onKeyDown={onKey}
          onKeyUp={onKey}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`h-12 w-full rounded-md border bg-surface pl-4 placeholder:text-ink-muted/85 focus:outline-2 focus:-outline-offset-1 focus:outline-primary ${error ? 'border-ink' : 'border-line'} ${trailing ? 'pr-24' : 'pr-4'}`}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {hint && (
        <div id={hintId} className="text-sm text-ink-muted">
          {hint}
        </div>
      )}
      {error && (
        <p id={errorId} role="alert" className="flex gap-2 text-sm/5 font-medium">
          <ErrorIcon />
          {error}
        </p>
      )}
      {note}
    </div>
  )
}
