import { Button } from '@/shared/components/ui/button'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { adminRequest, Metric, money, PageHeader } from '@/shared/admin'
import type { Banner, Dashboard, Order, Paginated, Product } from '@/shared/admin'

export function DashboardPage({ token }: { token: string }) {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [products, setProducts] = useState<Paginated<Product> | null>(null)
  const [orders, setOrders] = useState<Paginated<Order> | null>(null)
  const [banners, setBanners] = useState<Paginated<Banner> | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const [dashboardData, productData, orderData, bannerData] = await Promise.all([
        adminRequest<Dashboard>('/api/admin/dashboard', token),
        adminRequest<Paginated<Product>>('/api/admin/products?limit=100', token),
        adminRequest<Paginated<Order>>('/api/admin/orders?limit=100', token),
        adminRequest<Paginated<Banner>>('/api/admin/banners?limit=100', token),
      ])

      setDashboard(dashboardData)
      setProducts(productData)
      setOrders(orderData)
      setBanners(bannerData)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load dashboard')
    }
  }, [token])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [load])

  const totals = useMemo(
    () => ({
      activeProducts: products?.items.filter((product) => product.isActive).length ?? 0,
      pendingOrders: orders?.items.filter((order) => order.status === 'pending').length ?? 0,
      lowStock: products?.items.filter((product) => product.stock <= 5).length ?? 0,
      activeBanners: banners?.items.filter((banner) => banner.isActive).length ?? 0,
    }),
    [banners, orders, products],
  )

  return (
    <>
      <PageHeader
        action={<Button onClick={load} type="button" variant="secondary">Refresh</Button>}
        description="Track catalog health, order volume, sales signals, and merchandising readiness."
        eyebrow="Overview"
        title="Dashboard"
      />
      {error ? <div className="alert">{error}</div> : null}
      <section className="metric-grid">
        <Metric label="Reported sales" value={money(dashboard?.sales ?? 0)} />
        <Metric label="Reported orders" value={String(dashboard?.orders ?? 0)} />
        <Metric label="Active products" value={String(totals.activeProducts)} />
        <Metric label="Pending orders" value={String(totals.pendingOrders)} />
        <Metric label="Low stock" value={String(totals.lowStock)} />
        <Metric label="Active banners" value={String(totals.activeBanners)} />
      </section>
    </>
  )
}
