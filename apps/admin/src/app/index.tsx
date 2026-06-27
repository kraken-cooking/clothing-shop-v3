import { useMemo, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { AppQueryProvider } from './providers/query-provider'
import { createAdminRouter } from './routes'
import { ADMIN_TOKEN_KEY } from '@/shared/constants/auth'

export function App() {
  const [token, setToken] = useState(() => localStorage.getItem(ADMIN_TOKEN_KEY) || '')

  const router = useMemo(
    () =>
      createAdminRouter({
        onLogin: (nextToken) => {
          localStorage.setItem(ADMIN_TOKEN_KEY, nextToken)
          setToken(nextToken)
        },
        onLogout: () => {
          localStorage.removeItem(ADMIN_TOKEN_KEY)
          setToken('')
        },
        token,
      }),
    [token],
  )

  return (
    <AppQueryProvider>
      <RouterProvider router={router} />
    </AppQueryProvider>
  )
}

export default App
