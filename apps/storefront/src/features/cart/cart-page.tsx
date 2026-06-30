import { Link } from 'react-router-dom'

import { EmptyState } from '../../shared/components/empty-state'
import { QuantityControl } from '../../shared/components/quantity-control'
import { formatCurrency } from '../../shared/lib/format'
import { cartItemKey, useCart } from './cart-state'

export function CartPage() {
  const { items, totalPrice, updateQuantity, removeItem } = useCart()

  if (!items.length) {
    return (
      <EmptyState
        title="Your cart is empty"
        message="Start with the daily edit and collect a few pieces."
        actionLabel="Shop products"
        actionTo="/products"
      />
    )
  }

  return (
    <div className="cart-page">
      <div className="page-heading">
        <span>Selected pieces</span>
        <h1>Cart</h1>
        <p>{items.length} line items</p>
      </div>

      <div className="cart-layout">
        <section className="cart-list">
          {items.map((item) => {
            const key = cartItemKey(item)

            return (
              <article className="cart-item" key={key}>
                <Link to={`/products/${item.productId}`}>
                  {item.image ? <img src={item.image} alt={item.title} /> : null}
                </Link>
                <div>
                  <Link to={`/products/${item.productId}`}>{item.title}</Link>
                  <p>
                    {[item.color, item.size].filter(Boolean).join(' / ') ||
                      'Default option'}
                  </p>
                  <strong>{formatCurrency(item.price)}</strong>
                </div>
                <QuantityControl
                  value={item.quantity}
                  onChange={(quantity) => updateQuantity(key, quantity)}
                />
                <button
                  className="text-button"
                  onClick={() => removeItem(key)}
                  type="button"
                >
                  Remove
                </button>
              </article>
            )
          })}
        </section>

        <aside className="cart-summary">
          <span>Order summary</span>
          <div>
            <p>Subtotal</p>
            <strong>{formatCurrency(totalPrice)}</strong>
          </div>
          <p>
            Shipping and final confirmation are handled by the shop team after
            the order is placed.
          </p>
          <Link className="button button-dark" to="/checkout">
            Checkout
          </Link>
          <Link className="button button-light" to="/products">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  )
}
