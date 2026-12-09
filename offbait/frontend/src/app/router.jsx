import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, redirect } from 'react-router'
import { listProducts } from '../shared/api/catalog'
import PageState from '../shared/components/PageState/PageState'
import RequireAuth from '../shared/components/RequireAuth/RequireAuth'
import { productUrl } from '../shared/lib/format'
import { readJson } from '../shared/lib/storage'
import BareLayout from './layouts/BareLayout/BareLayout'
import StoreLayout from './layouts/StoreLayout/StoreLayout'

// Each page is its own chunk: visitors only download what they open.
const page = (load) => {
  const Component = lazy(load)
  return <Component />
}
const standalone = (element) => <Suspense fallback={<PageState />}>{element}</Suspense>

/** "Size guide" opens the guide on whatever product is first in the store right now. */
async function sizeGuide() {
  try {
    const { items } = await listProducts({ page_size: 4 })
    if (items.length) return redirect(`${productUrl(items[0].product_slug)}?guide=1`)
  } catch {
    // The shop page shows what went wrong and offers to retry.
  }
  return redirect('/shop')
}

// The admin is its own area: own layout and sign-in, and shoppers never download its code.
const adminRoutes = [
  { path: '/admin/login', element: standalone(page(() => import('../pages/admin/AdminLogin/AdminLoginPage'))) },
  {
    path: '/admin',
    element: standalone(page(() => import('./layouts/AdminLayout/AdminLayout'))),
    children: [
      { index: true, element: page(() => import('../pages/admin/AdminProducts/AdminProductsPage')) },
      { path: 'products/new', element: page(() => import('../pages/admin/AdminProductEdit/AdminProductEditPage')) },
      { path: 'products/:id', element: page(() => import('../pages/admin/AdminProductEdit/AdminProductEditPage')) },
      { path: 'orders', element: page(() => import('../pages/admin/AdminOrders/AdminOrdersPage')) },
      { path: 'orders/:number', element: page(() => import('../pages/admin/AdminOrderDetails/AdminOrderDetailsPage')) },
      { path: 'messages', element: page(() => import('../pages/admin/AdminMessages/AdminMessagesPage')) },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
]

export const router = createBrowserRouter([
  ...adminRoutes,
  {
    element: <BareLayout />,
    children: [
      { path: '/welcome', element: page(() => import('../pages/Welcome/WelcomePage')) },
      { path: '/login', element: page(() => import('../pages/Login/LoginPage')) },
      { path: '/order-confirmed', element: page(() => import('../pages/OrderConfirmation/OrderConfirmationPage')) },
    ],
  },
  {
    element: <StoreLayout />,
    children: [
      {
        path: '/',
        // First visit goes through the welcome screen once.
        loader: () => (readJson('ob_welcomed', false) ? null : redirect('/welcome')),
        element: page(() => import('../pages/Home/HomePage')),
      },
      { path: '/shop', element: page(() => import('../pages/Collection/CollectionPage')) },
      { path: '/products/:slug', element: page(() => import('../pages/Product/ProductPage')) },
      { path: '/cart', element: page(() => import('../pages/Cart/CartPage')) },
      { path: '/checkout', element: page(() => import('../pages/Checkout/CheckoutPage')) },
      {
        element: <RequireAuth />,
        children: [
          { path: '/account', element: page(() => import('../pages/Account/AccountPage')) },
          { path: '/account/orders', element: page(() => import('../pages/Orders/OrdersPage')) },
          { path: '/account/orders/:number', element: page(() => import('../pages/OrderDetails/OrderDetailsPage')) },
          { path: '/account/profile', element: page(() => import('../pages/Profile/ProfilePage')) },
        ],
      },
      { path: '/size-guide', loader: sizeGuide, element: <PageState />, hydrateFallbackElement: <PageState /> },
      { path: '/about', element: page(() => import('../pages/About/AboutPage')) },
      { path: '/contact', element: page(() => import('../pages/Contact/ContactPage')) },
      { path: '/shipping-returns', element: page(() => import('../pages/Shipping/ShippingPage')) },
      { path: '/policies/:policy', element: page(() => import('../pages/Policy/PolicyPage')) },
      { path: '*', element: page(() => import('../pages/NotFound/NotFoundPage')) },
    ],
  },
])
