import { apiRequest } from './client'
import type {
  Banner,
  Category,
  CommunityPost,
  CreateOrderPayload,
  OrderConfirmation,
  PaginatedResponse,
  Product,
  StorefrontHome,
} from './types'

export function getHome() {
  return apiRequest<StorefrontHome>('/api/storefront/home')
}

export function getCategories() {
  return apiRequest<Category[]>('/api/categories')
}

export function getCategory(slug: string) {
  return apiRequest<Category>(`/api/categories/${slug}`)
}

export function getCategoryBanners(slug: string) {
  return apiRequest<Banner[]>(`/api/banners/category/${slug}`)
}

export function getCommunityPosts(params: {
  search?: string
  type?: 'news' | 'notice' | 'qa'
} = {}) {
  const search = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim()) {
      search.set(key, String(value))
    }
  })

  const suffix = search.toString() ? `?${search.toString()}` : ''

  return apiRequest<CommunityPost[]>(`/api/community${suffix}`)
}

export function getProducts(params: {
  page?: number
  limit?: number
  search?: string
  category?: string
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'reviews'
} = {}) {
  const search = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim()) {
      search.set(key, String(value))
    }
  })

  const suffix = search.toString() ? `?${search.toString()}` : ''

  return apiRequest<PaginatedResponse<Product>>(`/api/products${suffix}`)
}

export function getProductCollection(
  collection: 'sale' | 'best-seller',
  params: {
    page?: number
    limit?: number
    search?: string
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'reviews'
  } = {},
) {
  const search = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim()) {
      search.set(key, String(value))
    }
  })

  const suffix = search.toString() ? `?${search.toString()}` : ''

  return apiRequest<PaginatedResponse<Product>>(
    `/api/products/collections/${collection}${suffix}`,
  )
}

export function getProduct(id: string) {
  return apiRequest<Product>(`/api/products/${id}`)
}

export function createOrder(payload: CreateOrderPayload) {
  return apiRequest<OrderConfirmation>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
