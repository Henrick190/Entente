import { useState, type FormEvent } from 'react'

type Values = Record<string, string>
type Validators<T extends Values> = { [K in keyof T]: (value: string, values: T) => string }
export type SubmitErrors<T extends Values> = Partial<Record<keyof T | 'form', string>>

/** Laisse le temps à un clic sur un bouton d'aboutir avant que l'erreur ne décale la page. */
const BLUR_DELAY_MS = 200

export interface FieldProps {
  name: string
  value: string
  error: string | undefined
  onChange: (value: string) => void
  onBlur: () => void
}

/** État, validation et envoi d'un formulaire. `submit` renvoie les erreurs du serveur, s'il y en a. */
export function useForm<T extends Values>(
  initialValues: T,
  validators: Validators<T>,
  submit: (values: T) => Promise<SubmitErrors<T> | void>,
) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<SubmitErrors<T>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function field(name: keyof T & string): FieldProps {
    return {
      name,
      value: values[name],
      error: errors[name],
      onChange: (value) => {
        setValues((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
      },
      // Signale une erreur en quittant le champ, mais pas s'il est resté vide.
      onBlur: () => {
        const message = values[name] && validators[name](values[name], values)
        if (!message) return
        window.setTimeout(
          () => setErrors((current) => (current[name] ? current : { ...current, [name]: message })),
          BLUR_DELAY_MS,
        )
      },
    }
  }

  function showErrors(form: HTMLFormElement, next: SubmitErrors<T>) {
    setErrors(next)
    const firstInvalid = Object.keys(values).find((name) => next[name])
    const input = firstInvalid ? form.elements.namedItem(firstInvalid) : null
    if (input instanceof HTMLElement) input.focus()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    const form = event.currentTarget

    const invalid: SubmitErrors<T> = {}
    for (const name in validators) {
      const message = validators[name](values[name], values)
      if (message) invalid[name] = message
    }
    if (Object.keys(invalid).length > 0) {
      showErrors(form, invalid)
      return
    }

    setErrors({})
    setIsSubmitting(true)
    try {
      const serverErrors = await submit(values)
      if (serverErrors) showErrors(form, serverErrors)
    } catch {
      setErrors({ form: 'L’envoi n’a pas abouti. Vérifiez votre connexion, puis réessayez.' } as SubmitErrors<T>)
    } finally {
      setIsSubmitting(false)
    }
  }

  return { values, field, formError: errors.form, isSubmitting, handleSubmit }
}
