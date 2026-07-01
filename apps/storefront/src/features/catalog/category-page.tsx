import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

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
import { ProductCard } from '../../shared/components/product-card'
import { ProductGrid } from '../../shared/components/product-grid'

type CategoryState = {
  category: Category
  banners: Banner[]
  products: PaginatedResponse<Product>
}

const slowandCategoryPaths: Record<string, string> = {
  'best-seller': 'best/66',
  bottom: 'bottom/26',
  knit: 'knit/193',
  made: 'made/82',
  new: 'new/122',
  sale: '라스트찬스/111',
  shirt: 'shirt/197',
  top: 'top/25',
}

const sortLinks = [
  { label: '신상품', method: 5 },
  { label: '낮은가격', method: 3 },
  { label: '높은가격', method: 4 },
  { label: '사용후기', method: 7 },
]

function getSortHref(slug: string, method: number) {
  const categoryPath = slowandCategoryPaths[slug]

  if (!categoryPath) {
    return null
  }

  const categoryNumber = categoryPath.split('/').at(-1)

  return `https://slowand.com/category/${categoryPath}/?cate_no=${categoryNumber}&sort_method=${method}#Product_ListMenu`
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
  const bestSellerProducts = data.products.items.slice(0, 8)

  return (
    <div className="category-page">
      <PageBanner banners={banners} />

      <section className="category-hero">
        <div>
          <span>{data.category.productCount} items</span>
          <h1>{data.category.name}</h1>
          {data.category.description ? <p>{data.category.description}</p> : null}
        </div>
      </section>

      {bestSellerProducts.length ? (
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
              const href = getSortHref(data.category.slug, sortLink.method)

              return href ? (
                <a href={href} key={sortLink.method}>
                  {sortLink.label}
                </a>
              ) : null
            })}
          </nav>
        </header>
        <ProductGrid products={data.products.items} />
      </section>
    </div>
  )
}
