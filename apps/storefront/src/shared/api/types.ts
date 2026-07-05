export type Category = {
  id: string
  slug: string
  name: string
  description: string
  productCount: number
}

export type Product = {
  id: string
  title: string
  categories: Category[]
  images: string[]
  description: string
  colors: string[]
  sizes: string[]
  price: number
  originalPrice: number
  discountPercent: number
  inStock: boolean
}

export type Banner = {
  id: string
  title: string
  placement: 'home' | 'category'
  images: string[]
  category: Category | null
}

export type CommunityPost = {
  id: string
  title: string
  body: string
  type: 'news' | 'notice' | 'qa'
  publishedAt: string
}

export type PaginatedResponse<T> = {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type StorefrontHome = {
  banners: Banner[]
  categories: Category[]
  featuredProducts: Product[]
  newArrivals: Product[]
}

export type CreateOrderPayload = {
  customerName: string
  customerPhone: string
  customerAddress: string
  note?: string
  items: {
    productId: string
    quantity: number
    color?: string
    size?: string
  }[]
}

export type OrderConfirmation = {
  id: string
  status: 'pending' | 'contacted' | 'confirmed' | 'completed' | 'cancelled'
  totalPrice: number
}
