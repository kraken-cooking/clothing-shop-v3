import { createContext, useContext } from 'react'

export type CartItem = {
  productId: string
  title: string
  image: string
  price: number
  color: string
  size: string
  quantity: number
}

export type AddCartItemInput = Omit<CartItem, 'quantity'> & {
  quantity?: number
}

export type CartContextValue = {
  items: CartItem[]
  itemCount: number
  totalPrice: number
  addItem: (item: AddCartItemInput) => void
  updateQuantity: (key: string, quantity: number) => void
  removeItem: (key: string) => void
  clearCart: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function cartItemKey(item: Pick<CartItem, 'productId' | 'color' | 'size'>) {
  return [item.productId, item.color, item.size].join('::')
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }

  return context
}
