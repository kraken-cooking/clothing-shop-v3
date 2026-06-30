import type { OrderConfirmation } from '../../shared/api/types'

const CONFIRMATION_KEY = 'clothing-shop-last-order'

export function storeOrderConfirmation(order: OrderConfirmation) {
  sessionStorage.setItem(CONFIRMATION_KEY, JSON.stringify(order))
}

export function readOrderConfirmation() {
  try {
    const value = sessionStorage.getItem(CONFIRMATION_KEY)
    return value ? (JSON.parse(value) as OrderConfirmation) : null
  } catch {
    return null
  }
}
