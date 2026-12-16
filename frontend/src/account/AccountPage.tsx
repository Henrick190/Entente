import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { DEMO_ACCOUNT, type Account } from '../auth/authClient'
import { PageHeader } from '../components/PageHeader'
import { useDocumentTitle } from '../components/useDocumentTitle'
import { AccountRow } from './AccountRow'
import { ChangeEmailForm } from './ChangeEmailForm'
import { ChangePasswordForm } from './ChangePasswordForm'
import { DeleteAccountForm } from './DeleteAccountForm'
import { GoogleRow } from './GoogleRow'
import { PageLink } from './PageLink'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-wrap items-start gap-x-12 gap-y-2 border-t border-line py-8 lg:py-12">
      <h2 className="w-60 text-xl font-medium lg:leading-17">{title}</h2>
      <div className="min-w-0 flex-[1_1_320px]">{children}</div>
    </section>
  )
}

export function AccountPage() {
  const navigate = useNavigate()
  // Données d'exemple, à remplacer par le compte connecté quand le backend existera.
  const [account, setAccount] = useState<Account>(DEMO_ACCOUNT)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [isPasswordChanged, setIsPasswordChanged] = useState(false)
  useDocumentTitle('Mon compte')

  function update(changes: Partial<Account>) {
    setAccount((current) => ({ ...current, ...changes }))
  }

  return (
    <div className="mx-auto min-h-svh max-w-280 px-6">
      <PageHeader link={{ to: '/connexion', label: 'Se déconnecter' }} />
      <main className="pt-6 pb-16 lg:pt-12">
        <h1 className="text-xl font-medium">Mon compte</h1>

        <PageLink account={account} onSlugChanged={(slug) => update({ slug, slugChangedAt: new Date() })} />

        <Section title="Connexion">
          <AccountRow
            label="E-mail"
            actionLabel="Modifier"
            actionName="Modifier l’e-mail"
            renderForm={(close) => (
              <ChangeEmailForm
                onCancel={close}
                onChanged={(email) => {
                  setPendingEmail(email)
                  close()
                }}
              />
            )}
          >
            <p className="wrap-anywhere">{account.email}</p>
            {pendingEmail && (
              <div role="status" className="mt-4">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 wrap-anywhere">
                  {pendingEmail}
                  <span className="rounded-md bg-pending-bg px-2 py-0.5 text-sm/5 font-medium text-pending-text">
                    En attente
                  </span>
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Ouvrez le lien envoyé à cette adresse pour la confirmer. D’ici là, l’ancienne sert encore.
                </p>
              </div>
            )}
          </AccountRow>

          <AccountRow
            label="Mot de passe"
            actionLabel={account.hasPassword ? 'Modifier' : 'Créer'}
            actionName={account.hasPassword ? 'Modifier le mot de passe' : 'Créer un mot de passe'}
            renderForm={(close) => (
              <ChangePasswordForm
                account={account}
                onCancel={close}
                onChanged={() => {
                  setIsPasswordChanged(true)
                  update({ hasPassword: true })
                  close()
                }}
              />
            )}
          >
            <p>{account.hasPassword ? <span aria-label="Masqué">••••••••</span> : 'Aucun'}</p>
            {isPasswordChanged && (
              <p role="status" className="mt-1 text-sm text-ink-muted">
                Modifié à l’instant
              </p>
            )}
          </AccountRow>

          <GoogleRow account={account} onChanged={(googleEmail) => update({ googleEmail })} />
        </Section>

        <Section title="Supprimer le compte">
          <AccountRow
            actionLabel="Supprimer"
            actionName="Supprimer le compte"
            isDanger
            renderForm={(close) => (
              <DeleteAccountForm slug={account.slug} onCancel={close} onDeleted={() => navigate('/')} />
            )}
          >
            <p className="max-w-120 text-ink-muted">
              Votre page, vos disponibilités et vos demandes seront effacées. Vous ne pourrez pas les récupérer.
            </p>
          </AccountRow>
        </Section>
      </main>
    </div>
  )
}
