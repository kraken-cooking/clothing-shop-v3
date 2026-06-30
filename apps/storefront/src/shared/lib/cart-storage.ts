import type { CartItem } from '../../features/cart/cart-state'

const CART_KEY = 'clothing-shop-storefront-cart'

export function readStoredCart(): CartItem[] {
  try {
    const value = localStorage.getItem(CART_KEY)
    return value ? (JSON.parse(value) as CartItem[]) : []
  } catch {
    return []
  }
}

export function writeStoredCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items))
}
