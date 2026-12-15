import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { getMe, type AuthUser } from '../api/auth'
import { ProtectedRoute } from './ProtectedRoute'

vi.mock('../api/auth', () => ({
  getMe: vi.fn(),
}))

const user: AuthUser = {
  id: 'user-1',
  email: 'sam@example.com',
  full_name: 'Sam',
}

function renderProtectedRoute() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/app']}>
        <Routes>
          <Route path="/login" element={<p>Sign in page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<p>Protected content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.mocked(getMe).mockReset()
  })

  it('redirects signed-out visitors to login', async () => {
    vi.mocked(getMe).mockRejectedValue(new ApiError(401, 'Not signed in'))

    renderProtectedRoute()

    expect(await screen.findByText('Sign in page')).toBeTruthy()
  })

  it('shows protected content when signed in', async () => {
    vi.mocked(getMe).mockResolvedValue(user)

    renderProtectedRoute()

    expect(await screen.findByText('Protected content')).toBeTruthy()
  })
})
