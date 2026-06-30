import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { getProducts } from '../../shared/api/storefront-api'
import type { PaginatedResponse, Product } from '../../shared/api/types'
import { EmptyState } from '../../shared/components/empty-state'
import { ProductGrid } from '../../shared/components/product-grid'

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState<PaginatedResponse<Product> | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )

  const page = Number(searchParams.get('page')) || 1
  const search = searchParams.get('search') || ''

  useEffect(() => {
    let ignore = false

    getProducts({ page, limit: 12, search })
      .then((products) => {
        if (!ignore) {
          setData(products)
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
  }, [page, search])

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
  }

  if (status === 'loading') {
    return <EmptyState title="Loading products" message="Finding the edit." />
  }

  if (status === 'error' || !data) {
    return (
      <EmptyState
        title="Products unavailable"
        message="The product list could not be loaded."
      />
    )
  }

  return (
    <div className="catalog-page">
      <div className="page-heading">
        <span>{search ? `Search results for "${search}"` : 'All products'}</span>
        <h1>Shop</h1>
        <p>{data.total} pieces</p>
      </div>

      {data.items.length ? (
        <>
          <ProductGrid products={data.items} />
          <div className="pager">
            <button disabled={page <= 1} onClick={() => goToPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {data.page} of {data.totalPages}
            </span>
            <button
              disabled={page >= data.totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <EmptyState
          title="No products found"
          message="Try a softer search or browse the full shop."
          actionLabel="All products"
          actionTo="/products"
        />
      )}

      <Link className="floating-shop-link" to="/">
        Back to home
      </Link>
    </div>
  )
}
