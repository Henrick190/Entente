import { authClient, type Account } from '../auth/authClient'
import { SLUG_CHANGE_INTERVAL_DAYS, toSlug, validateSlug } from '../auth/slug'
import { SlugField } from '../auth/SlugField'
import { validateCurrentPassword } from '../auth/validation'
import { PasswordField } from '../components/PasswordField'
import { useForm } from '../components/useForm'
import { AccountForm } from './AccountForm'

interface ChangeSlugFormProps {
  account: Account
  onChanged: (slug: string) => void
  onCancel: () => void
}

export function ChangeSlugForm({ account, onChanged, onCancel }: ChangeSlugFormProps) {
  const { field, formError, isSubmitting, handleSubmit } = useForm(
    { slug: '', password: '' },
    {
      slug: (value) => (toSlug(value) === account.slug ? 'C’est déjà votre adresse' : validateSlug(value)),
      // Sans mot de passe, le backend demandera une nouvelle connexion Google.
      password: account.hasPassword ? validateCurrentPassword : () => '',
    },
    async ({ slug, password }) => {
      const result = await authClient.changeSlug({ slug: toSlug(slug), password })
      if (result === 'slug-taken') return { slug: 'Cette adresse est déjà prise, choisissez-en une autre' }
      if (result === 'invalid-credentials') return { password: 'Mot de passe incorrect' }
      onChanged(toSlug(slug))
    },
  )

  return (
    <AccountForm
      submitLabel="Changer l’adresse"
      formError={formError}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <p className="text-ink-muted">
        Vos liens déjà partagés continueront de marcher&nbsp;: /{account.slug} mènera à la nouvelle adresse, et personne
        d’autre ne pourra la prendre. Vous pourrez changer de nouveau dans {SLUG_CHANGE_INTERVAL_DAYS} jours.
      </p>
      <SlugField
        {...field('slug')}
        label="Nouvelle adresse"
        placeholder="nouvelle-adresse"
        intro="Ce sera aussi votre nom d’utilisateur pour vous connecter."
        currentSlug={account.slug}
        autoFocus
      />
      {account.hasPassword && (
        <PasswordField
          {...field('password')}
          label="Mot de passe, pour confirmer"
          placeholder="Votre mot de passe"
          autoComplete="current-password"
        />
      )}
    </AccountForm>
  )
}
