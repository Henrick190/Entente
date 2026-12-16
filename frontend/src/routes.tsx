import type { RouteObject } from 'react-router'
import { AccountPage } from './account/AccountPage'
import { ChooseSlugPage } from './auth/pages/ChooseSlugPage'
import { ConfirmationExpiredPage } from './auth/pages/ConfirmationExpiredPage'
import { EmailConfirmedPage } from './auth/pages/EmailConfirmedPage'
import { ForgotPasswordPage } from './auth/pages/ForgotPasswordPage'
import { GoogleInterruptedPage } from './auth/pages/GoogleInterruptedPage'
import { ResetLinkExpiredPage } from './auth/pages/ResetLinkExpiredPage'
import { ResetPasswordPage } from './auth/pages/ResetPasswordPage'
import { SignInPage } from './auth/pages/SignInPage'
import { SignUpPage } from './auth/pages/SignUpPage'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProviderPage } from './pages/ProviderPage'

// Le premier segment de chaque route doit figurer dans RESERVED_SLUGS (src/auth/slug.ts).
export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },

  { path: '/inscription', element: <SignUpPage /> },
  { path: '/inscription/nom', element: <ChooseSlugPage /> },
  { path: '/confirmation-email', element: <EmailConfirmedPage /> },
  { path: '/confirmation-email/expiree', element: <ConfirmationExpiredPage /> },
  { path: '/connexion', element: <SignInPage /> },
  { path: '/connexion/google-interrompu', element: <GoogleInterruptedPage /> },
  { path: '/mot-de-passe/oublie', element: <ForgotPasswordPage /> },
  { path: '/mot-de-passe/nouveau', element: <ResetPasswordPage /> },
  { path: '/mot-de-passe/expire', element: <ResetLinkExpiredPage /> },
  { path: '/compte', element: <AccountPage /> },

  // Provisoires, en attendant les textes.
  { path: '/mentions-legales', element: <ComingSoonPage title="Mentions légales" /> },
  { path: '/conditions-generales', element: <ComingSoonPage title="Conditions générales d’utilisation" /> },
  { path: '/confidentialite', element: <ComingSoonPage title="Politique de confidentialité" /> },
  { path: '/cookies', element: <ComingSoonPage title="Cookies" /> },

  { path: '/:slug', element: <ProviderPage /> },
  { path: '*', element: <NotFoundPage /> },
]
