import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import '@fontsource/anton/latin-400.css'
import '@fontsource/archivo/latin-400.css'
import '@fontsource/archivo/latin-600.css'
import '@fontsource/archivo/latin-700.css'
import '@fontsource/permanent-marker/latin-400.css'
import './shared/styles/tokens.css'
import './shared/styles/base.css'
import AuthProvider from './app/providers/AuthProvider'
import CartProvider from './app/providers/CartProvider'
import { router } from './app/router'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  </StrictMode>,
)
