import { Search, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import { useCart } from '../../features/cart/cart-state'
import { getCategories } from '../api/storefront-api'
import type { Category } from '../api/types'

export function SiteHeader() {
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const { itemCount } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    let ignore = false

    getCategories()
      .then((items) => {
        if (!ignore) {
          setCategories(items.slice(0, 8))
        }
      })
      .catch(() => {
        if (!ignore) {
          setCategories([])
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = search.trim()

    navigate(value ? `/products?search=${encodeURIComponent(value)}` : '/products')
  }

  return (
    <header className="site-header">
      <div className="header-top">
        <Link className="brand" to="/">
          SLOW SHOP
        </Link>
        <form className="header-search" onSubmit={handleSubmit}>
          <Search size={16} aria-hidden="true" />
          <input
            aria-label="Search products"
            id="site-search"
            name="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search daily pieces"
          />
        </form>
        <Link className="cart-link" to="/cart" aria-label="Open cart">
          <ShoppingBag size={18} aria-hidden="true" />
          <span>{itemCount}</span>
        </Link>
      </div>
      <nav className="category-nav" aria-label="Main navigation">
        <NavLink to="/category/sale">Sale</NavLink>
        <NavLink to="/category/best-seller">Best Seller</NavLink>
        {categories.map((category) => (
          <NavLink key={category.id} to={`/category/${category.slug}`}>
            {category.name}
          </NavLink>
        ))}
        <NavLink to="/community">Community</NavLink>
      </nav>
    </header>
  )
}
