import { request } from '@/shared/services/api-client'

export type LoginCredentials = {
  email: string
  password: string
}

export type LoginResponse = {
  accessToken: string
}

export function loginAdmin(credentials: LoginCredentials) {
  return request<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}
