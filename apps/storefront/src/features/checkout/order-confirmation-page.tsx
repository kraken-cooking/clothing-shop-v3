import { Link, useLocation } from 'react-router-dom'

import type { OrderConfirmation } from '../../shared/api/types'
import { EmptyState } from '../../shared/components/empty-state'
import { formatCurrency } from '../../shared/lib/format'
import { readOrderConfirmation } from './order-confirmation-storage'

export function OrderConfirmationPage() {
  const location = useLocation()
  const order =
    (location.state as OrderConfirmation | null) || readOrderConfirmation()

  if (!order) {
    return (
      <EmptyState
        title="No order confirmation"
        message="Place an order to see confirmation details."
        actionLabel="Shop products"
        actionTo="/products"
      />
    )
  }

  return (
    <section className="confirmation-page">
      <span>Order received</span>
      <h1>Thank you</h1>
      <p>
        Your order is now <strong>{order.status}</strong>. Our team will contact
        you to confirm the final details.
      </p>
      <dl>
        <div>
          <dt>Order ID</dt>
          <dd>{order.id}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatCurrency(order.totalPrice)}</dd>
        </div>
      </dl>
      <Link className="button button-dark" to="/products">
        Continue shopping
      </Link>
    </section>
  )
}
