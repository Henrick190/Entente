import { useState, type KeyboardEvent } from 'react'
import { QUIET_LINK_CLASS } from './buttonStyles'
import { TextField, type TextFieldProps } from './TextField'

export function PasswordField(props: Omit<TextFieldProps, 'type' | 'trailing' | 'note' | 'onKey'>) {
  const [isVisible, setIsVisible] = useState(false)
  const [isCapsLockOn, setIsCapsLockOn] = useState(false)

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    setIsCapsLockOn(event.getModifierState('CapsLock'))
  }

  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      onKey={handleKey}
      note={
        isCapsLockOn && (
          <p role="status" className="text-sm font-medium">
            Verr. Maj. est activé
          </p>
        )
      }
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          className={`${QUIET_LINK_CLASS} px-3 text-sm`}
        >
          {isVisible ? 'Masquer' : 'Afficher'}
        </button>
      }
    />
  )
}
