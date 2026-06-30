import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
  getCategory,
  getCategoryBanners,
  getProducts,
} from '../../shared/api/storefront-api'
import type {
  Banner,
  Category,
  PaginatedResponse,
  Product,
} from '../../shared/api/types'
import { EmptyState } from '../../shared/components/empty-state'
import { PageBanner } from '../../shared/components/page-banner'
import { ProductGrid } from '../../shared/components/product-grid'

type CategoryState = {
  category: Category
  banners: Banner[]
  products: PaginatedResponse<Product>
}

export function CategoryPage() {
  const { slug = '' } = useParams()
  const [data, setData] = useState<CategoryState | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )

  useEffect(() => {
    let ignore = false

    Promise.all([
      getCategory(slug),
      getCategoryBanners(slug),
      getProducts({ category: slug, limit: 12 }),
    ])
      .then(([category, banners, products]) => {
        if (!ignore) {
          setData({ category, banners, products })
          setStatus('ready')
        }
      })
      .catch(() => {
        if (!ignore) {
          setStatus('error')
        }
      })

    return () => {
      ignore = true
    }
  }, [slug])

  if (status === 'loading') {
    return <EmptyState title="Loading category" message="Curating the shelf." />
  }

  if (status === 'error' || !data) {
    return (
      <EmptyState
        title="Category unavailable"
        message="This category could not be loaded."
        actionLabel="Browse all"
        actionTo="/products"
      />
    )
  }

  const banners = data.banners.filter((banner) => banner.images.length)

  return (
    <div className="category-page">
      {banners.length ? <PageBanner banners={banners} /> : null}

      <section className="category-hero">
        <div>
          <span>{data.category.productCount} items</span>
          <h1>{data.category.name}</h1>
          <p>
            A focused rail of pieces selected for easy styling and daily wear.
          </p>
          <Link className="button button-light" to="/products">
            All products
          </Link>
        </div>
      </section>
      <ProductGrid products={data.products.items} />
    </div>
  )
}
