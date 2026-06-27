const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

export type UploadResponse = {
  hashId: string
  name: string
  extension: string
  url: string
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(await response.text())
  }

  return response.json() as Promise<T>
}

export async function adminRequest<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  return request<T>(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })
}

export async function uploadFile(file: File, token: string): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE_URL}/api/admin/uploads`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  })

  if (!response.ok) {
    throw new Error(await response.text())
  }

  return response.json() as Promise<UploadResponse>
}

export function resolveMediaUrl(url: string) {
  if (/^(https?:|data:|blob:)/.test(url)) {
    return url
  }

  if (url.startsWith('/') && API_BASE_URL) {
    return `${API_BASE_URL}${url}`
  }

  return url
}
