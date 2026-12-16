import { createBrowserRouter } from 'react-router'
import { RootLayout } from './components/RootLayout'
import { routes } from './routes'

export const router = createBrowserRouter([{ element: <RootLayout />, children: routes }])
