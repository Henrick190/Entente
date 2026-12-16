import { createBrowserRouter } from 'react-router'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProviderPage } from './pages/ProviderPage'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  // Provisoires : sans ces routes, /:slug prendrait ces adresses pour des prestataires.
  { path: '/connexion', element: <ComingSoonPage title="Connexion" /> },
  { path: '/inscription', element: <ComingSoonPage title="Créer ma page" /> },
  { path: '/mentions-legales', element: <ComingSoonPage title="Mentions légales" /> },
  { path: '/conditions-generales', element: <ComingSoonPage title="Conditions générales d’utilisation" /> },
  { path: '/confidentialite', element: <ComingSoonPage title="Politique de confidentialité" /> },
  { path: '/cookies', element: <ComingSoonPage title="Cookies" /> },
  { path: '/:slug', element: <ProviderPage /> },
  { path: '*', element: <NotFoundPage /> },
])
