import { useNavigate } from 'react-router'
import { PRIMARY_BUTTON_CLASS } from '../../components/buttonStyles'
import { FormAlert } from '../../components/FormAlert'
import { SubmitButton } from '../../components/SubmitButton'
import { useForm } from '../../components/useForm'
import { authClient } from '../authClient'
import { SplitLayout } from '../../components/SplitLayout'
import { LegalNotice } from '../LegalNotice'
import { toSlug, validateSlug } from '../slug'
import { SlugField } from '../SlugField'

/** Après une première inscription avec Google, qui ne fournit pas de nom d'utilisateur. */
export function ChooseSlugPage() {
  const navigate = useNavigate()
  const { field, formError, isSubmitting, handleSubmit } = useForm(
    { slug: '' },
    { slug: validateSlug },
    async ({ slug }) => {
      const result = await authClient.chooseSlug(toSlug(slug))
      if (result === 'slug-taken') return { slug: 'Ce nom est déjà pris, choisissez-en un autre' }
      navigate('/compte')
    },
  )

  return (
    <SplitLayout
      title="Choisissez votre nom"
      intro="Votre compte Google est relié. Il reste à choisir votre nom d’utilisateur : c’est aussi le lien que vous donnerez à vos clients."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <FormAlert message={formError} />
        <SlugField {...field('slug')} />
        <SubmitButton
          label="Créer ma page"
          pendingLabel="Création de la page…"
          isSubmitting={isSubmitting}
          className={PRIMARY_BUTTON_CLASS}
        />
      </form>
      <LegalNotice />
    </SplitLayout>
  )
}
