import { createBrowserRouter } from 'react-router'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProviderPage } from './pages/ProviderPage'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/:slug', element: <ProviderPage /> },
  { path: '*', element: <NotFoundPage /> },
])
