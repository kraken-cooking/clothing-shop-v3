import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { readStoredCart, writeStoredCart } from '../../shared/lib/cart-storage'
import { CartContext, cartItemKey } from './cart-state'
import type { CartContextValue, CartItem } from './cart-state'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart())

  useEffect(() => {
    writeStoredCart(items)
  }, [items])

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((total, item) => total + item.quantity, 0)
    const totalPrice = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    )

    return {
      items,
      itemCount,
      totalPrice,
      addItem: (input) => {
        setItems((current) => {
          const key = cartItemKey(input)
          const quantity = input.quantity ?? 1
          const existing = current.find((item) => cartItemKey(item) === key)

          if (existing) {
            return current.map((item) =>
              cartItemKey(item) === key
                ? { ...item, quantity: item.quantity + quantity }
                : item,
            )
          }

          return [...current, { ...input, quantity }]
        })
      },
      updateQuantity: (key, quantity) => {
        setItems((current) =>
          current.map((item) =>
            cartItemKey(item) === key
              ? { ...item, quantity: Math.max(1, quantity) }
              : item,
          ),
        )
      },
      removeItem: (key) => {
        setItems((current) =>
          current.filter((item) => cartItemKey(item) !== key),
        )
      },
      clearCart: () => setItems([]),
    }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
