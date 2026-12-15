import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getMe, logIn } from '../api/auth'
import { ApiError } from '../api/client'
import { Login } from './Login'

vi.mock('../api/auth', () => ({
  getMe: vi.fn(),
  logIn: vi.fn(),
}))

describe('Login', () => {
  beforeEach(() => {
    vi.mocked(getMe).mockReset()
    vi.mocked(logIn).mockReset()
    vi.mocked(getMe).mockResolvedValue(null)
  })

  it('shows the server error message on a 401 response', async () => {
    vi.mocked(logIn).mockRejectedValue(
      new ApiError(401, 'Invalid email or password'),
    )
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    const user = userEvent.setup()

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<Login />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await user.type(screen.getByLabelText('Email'), 'sam@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe('Invalid email or password')
  })
})
