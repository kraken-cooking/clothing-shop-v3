export function imageUrl(value?: string) {
  if (!value) {
    return ''
  }

  if (value.startsWith('http') || value.startsWith('data:')) {
    return value
  }

  return value.startsWith('/') ? value : `/${value}`
}
