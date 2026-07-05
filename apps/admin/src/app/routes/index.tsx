import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '@/features/auth/pages/login-page'
import { AdminShell } from '@/shared/components/layout/admin-shell'

const DashboardPage = lazy(async () => ({
  default: (await import('@/features/dashboard/pages')).DashboardPage,
}))
const ProductsPage = lazy(async () => ({
  default: (await import('@/features/products/pages')).ProductsPage,
}))
const ProductFormPage = lazy(async () => ({
  default: (await import('@/features/products/pages')).ProductFormPage,
}))
const CategoriesPage = lazy(async () => ({
  default: (await import('@/features/categories/pages')).CategoriesPage,
}))
const CategoryFormPage = lazy(async () => ({
  default: (await import('@/features/categories/pages')).CategoryFormPage,
}))
const BannersPage = lazy(async () => ({
  default: (await import('@/features/banners/pages')).BannersPage,
}))
const BannerFormPage = lazy(async () => ({
  default: (await import('@/features/banners/pages')).BannerFormPage,
}))
const CommunityPage = lazy(async () => ({
  default: (await import('@/features/community/pages')).CommunityPage,
}))
const CommunityFormPage = lazy(async () => ({
  default: (await import('@/features/community/pages')).CommunityFormPage,
}))
const OrdersPage = lazy(async () => ({
  default: (await import('@/features/orders/pages')).OrdersPage,
}))
const OrderEditPage = lazy(async () => ({
  default: (await import('@/features/orders/pages')).OrderEditPage,
}))
const ShadcnPreviewPage = lazy(async () => ({
  default: (await import('@/features/devtools/pages')).ShadcnPreviewPage,
}))

type CreateAdminRouterOptions = {
  onLogin: (token: string) => void
  onLogout: () => void
  token: string
}

export function createAdminRouter({ onLogin, onLogout, token }: CreateAdminRouterOptions) {
  if (!token) {
    return createBrowserRouter([
      {
        element: <LoginPage onLogin={onLogin} />,
        path: '*',
      },
    ])
  }

  return createBrowserRouter([
    {
      element: <AdminShell onLogout={onLogout} />,
      path: '/',
      children: [
        {
          element: <Navigate replace to="/dashboard" />,
          index: true,
        },
        {
          element: withRouteFallback(<DashboardPage token={token} />),
          path: 'dashboard',
        },
        {
          element: withRouteFallback(<ProductsPage token={token} />),
          path: 'products',
        },
        {
          element: withRouteFallback(<ProductFormPage token={token} />),
          path: 'products/add',
        },
        {
          element: withRouteFallback(<ProductFormPage token={token} />),
          path: 'products/edit/:id',
        },
        {
          element: withRouteFallback(<CategoriesPage token={token} />),
          path: 'categories',
        },
        {
          element: withRouteFallback(<CategoryFormPage token={token} />),
          path: 'categories/add',
        },
        {
          element: withRouteFallback(<CategoryFormPage token={token} />),
          path: 'categories/edit/:id',
        },
        {
          element: withRouteFallback(<BannersPage token={token} />),
          path: 'banners',
        },
        {
          element: withRouteFallback(<BannerFormPage token={token} />),
          path: 'banners/add',
        },
        {
          element: withRouteFallback(<BannerFormPage token={token} />),
          path: 'banners/edit/:id',
        },
        {
          element: withRouteFallback(<CommunityPage token={token} />),
          path: 'community',
        },
        {
          element: withRouteFallback(<CommunityFormPage token={token} />),
          path: 'community/add',
        },
        {
          element: withRouteFallback(<CommunityFormPage token={token} />),
          path: 'community/edit/:id',
        },
        {
          element: withRouteFallback(<OrdersPage token={token} />),
          path: 'orders',
        },
        {
          element: withRouteFallback(<OrderEditPage token={token} />),
          path: 'orders/edit/:id',
        },
        {
          element: withRouteFallback(<ShadcnPreviewPage />),
          path: 'components',
        },
        {
          element: <Navigate replace to="/dashboard" />,
          path: '*',
        },
      ],
    },
  ])
}

function withRouteFallback(children: ReactNode) {
  return <Suspense fallback={<div className="route-loading">Loading...</div>}>{children}</Suspense>
}
