import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useCart } from '../cart/cart-state'
import { createOrder } from '../../shared/api/storefront-api'
import { EmptyState } from '../../shared/components/empty-state'
import { formatCurrency } from '../../shared/lib/format'
import { storeOrderConfirmation } from './order-confirmation-storage'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { items, totalPrice, clearCart } = useCart()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!items.length) {
    return (
      <EmptyState
        title="Cart is empty"
        message="Add a piece before checking out."
        actionLabel="Shop products"
        actionTo="/products"
      />
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const formData = new FormData(event.currentTarget)
      const confirmation = await createOrder({
        customerName: String(formData.get('customerName') || ''),
        customerPhone: String(formData.get('customerPhone') || ''),
        customerAddress: String(formData.get('customerAddress') || ''),
        note: String(formData.get('note') || ''),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          color: item.color,
          size: item.size,
        })),
      })

      storeOrderConfirmation(confirmation)
      clearCart()
      navigate('/order-confirmation', { state: confirmation })
    } catch {
      setError('We could not place the order. Please check the form and retry.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="checkout-page">
      <div className="page-heading">
        <span>Almost there</span>
        <h1>Checkout</h1>
        <p>{formatCurrency(totalPrice)}</p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              id="customerName"
              name="customerName"
              required
            />
          </label>
          <label>
            Phone
            <input
              id="customerPhone"
              name="customerPhone"
              required
            />
          </label>
          <label>
            Address
            <textarea
              id="customerAddress"
              name="customerAddress"
              required
              rows={4}
            />
          </label>
          <label>
            Note
            <textarea
              id="note"
              name="note"
              rows={3}
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="button button-dark" disabled={submitting}>
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>

        <aside className="checkout-summary">
          <span>Items</span>
          {items.map((item) => (
            <div
              className="checkout-line"
              key={`${item.productId}-${item.color}-${item.size}`}
            >
              <div className="checkout-line-details">
                <strong>{item.title}</strong>
                <div className="checkout-line-meta">
                  {item.color ? (
                    <span className="checkout-line-color">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: item.color }}
                      />
                      Color: {item.color}
                    </span>
                  ) : null}
                  {item.size ? <span>Size: {item.size}</span> : null}
                </div>
                <small>
                  {item.quantity} x {formatCurrency(item.price)} each
                </small>
              </div>
              <div className="checkout-line-price">
                <span>{formatCurrency(item.price)}</span>
                <strong>{formatCurrency(item.price * item.quantity)}</strong>
              </div>
            </div>
          ))}
          <div className="checkout-total">
            <span>Total</span>
            <strong>{formatCurrency(totalPrice)}</strong>
          </div>
          <Link to="/cart">Edit cart</Link>
        </aside>
      </div>
    </div>
  )
}
