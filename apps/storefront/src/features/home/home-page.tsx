import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { getHome } from '../../shared/api/storefront-api'
import type { StorefrontHome } from '../../shared/api/types'
import { EmptyState } from '../../shared/components/empty-state'
import { PageBanner } from '../../shared/components/page-banner'
import { ProductGrid } from '../../shared/components/product-grid'

export function HomePage() {
  const [data, setData] = useState<StorefrontHome | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )

  useEffect(() => {
    let ignore = false

    getHome()
      .then((home) => {
        if (!ignore) {
          setData(home)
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
  }, [])

  if (status === 'loading') {
    return <EmptyState title="Loading shop" message="Preparing the edit." />
  }

  if (status === 'error' || !data) {
    return (
      <EmptyState
        title="Shop is warming up"
        message="The storefront data could not be loaded."
        actionLabel="Browse products"
        actionTo="/products"
      />
    )
  }

  const banners = data.banners.filter((banner) => banner.images.length)

  return (
    <div className="home-page">
      {banners.length ? <PageBanner banners={banners} /> : null}

      <section className="hero-section hero-section-compact">
        <div className="hero-copy">
          <span>New season edit</span>
          <h1>Daily pieces with a soft rhythm</h1>
          <p>
            Practical silhouettes, calm colors, and easy layers for everyday
            dressing.
          </p>
          <Link className="button button-dark" to="/products">
            Shop all
          </Link>
        </div>
      </section>

      <section className="category-strip" aria-label="Featured categories">
        <Link to="/category/sale">
          <strong>Sale</strong>
          <span>Selected markdowns and last-chance pieces</span>
        </Link>
        <Link to="/category/best-seller">
          <strong>Best Seller</strong>
          <span>The pieces customers return to most</span>
        </Link>
        {data.categories.map((category) => (
          <Link key={category.id} to={`/category/${category.slug}`}>
            <strong>{category.name}</strong>
            <span>{category.description || `${category.productCount} items`}</span>
          </Link>
        ))}
      </section>

      <section className="product-section">
        <div className="section-heading">
          <span>Most loved now</span>
          <h2>Today Best</h2>
          <Link to="/products">View all</Link>
        </div>
        <ProductGrid products={data.featuredProducts} />
      </section>

      <section className="product-section">
        <div className="section-heading">
          <span>Freshly arrived</span>
          <h2>New Arrivals</h2>
          <Link to="/products">Explore</Link>
        </div>
        <ProductGrid products={data.newArrivals} />
      </section>
    </div>
  )
}
