import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'

import {
  getCategory,
  getCategoryBanners,
  getProductCollection,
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
import { ProductCard } from '../../shared/components/product-card'
import { ProductGrid } from '../../shared/components/product-grid'

type CategoryState = {
  category: Category
  banners: Banner[]
  products: PaginatedResponse<Product>
}

type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'reviews'
type ProductCollection = 'sale' | 'best-seller'

const collectionMeta: Record<ProductCollection, Omit<Category, 'productCount'>> = {
  'best-seller': {
    id: 'best-seller',
    slug: 'best-seller',
    name: 'Best Seller',
    description: 'Popular items ranked automatically from customer orders.',
  },
  sale: {
    id: 'sale',
    slug: 'sale',
    name: 'Sale',
    description: 'Selected items with active product discounts.',
  },
}

const sortLinks = [
  { label: 'New arrivals', value: 'newest' },
  { label: 'Low price', value: 'price_asc' },
  { label: 'High price', value: 'price_desc' },
  { label: 'Reviews', value: 'reviews' },
] satisfies { label: string; value: ProductSort }[]

function isProductSort(value: string | null): value is ProductSort {
  return sortLinks.some((sortLink) => sortLink.value === value)
}

function isProductCollection(value: string): value is ProductCollection {
  return value === 'sale' || value === 'best-seller'
}

export function CategoryPage() {
  const { slug = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState<CategoryState | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )
  const sortParam = searchParams.get('sort')
  const isCollection = isProductCollection(slug)
  const defaultSort: ProductSort = slug === 'best-seller' ? 'reviews' : 'newest'
  const sort: ProductSort = isProductSort(sortParam) ? sortParam : defaultSort

  useEffect(() => {
    let ignore = false
    const loadData = isProductCollection(slug)
      ? getProductCollection(slug, { limit: 12, sort }).then((products) => ({
          category: {
            ...collectionMeta[slug],
            productCount: products.total,
          },
          banners: [],
          products,
        }))
      : Promise.all([
          getCategory(slug),
          getCategoryBanners(slug),
          getProducts({ category: slug, limit: 12, sort }),
        ]).then(([category, banners, products]) => ({
          category,
          banners,
          products,
        }))

    loadData
      .then((nextData) => {
        if (!ignore) {
          setData(nextData)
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
  }, [slug, sort])

  function applySort(nextSort: ProductSort) {
    const next = new URLSearchParams(searchParams)

    if (nextSort === defaultSort) {
      next.delete('sort')
    } else {
      next.set('sort', nextSort)
    }

    setSearchParams(next)
  }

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
  const bestSellerProducts = data.products.items.slice(0, 8)

  return (
    <div className="category-page">
      <PageBanner banners={banners} />

      {!isCollection && bestSellerProducts.length ? (
        <section className="category-best-seller">
          <div className="section-heading">
            <span>Best seller</span>
            <h2>Best seller item of this category</h2>
          </div>
          <div className="category-best-seller-track" aria-label="Best seller products">
            {bestSellerProducts.map((product) => (
              <div className="category-best-seller-card" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="category-products-section">
        <header className="category-products-header">
          <h2>{data.category.name}</h2>
          <nav className="category-sort-links" aria-label="Category sorting">
            {sortLinks.map((sortLink) => {
              const isActive = sortLink.value === sort

              return (
                <button
                  className={isActive ? 'active' : undefined}
                  type="button"
                  key={sortLink.value}
                  onClick={() => applySort(sortLink.value)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {sortLink.label}
                </button>
              )
            })}
          </nav>
        </header>
        <ProductGrid products={data.products.items} />
      </section>
    </div>
  )
}
