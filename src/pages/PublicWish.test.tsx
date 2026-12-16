import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPublicWish } from '../api/public'
import { ApiError } from '../api/client'
import { PublicWish } from './PublicWish'

vi.mock('../api/public', () => ({
  getPublicWish: vi.fn(),
}))

describe('PublicWish', () => {
  beforeEach(() => {
    vi.mocked(getPublicWish).mockReset()
  })

  it('renders a public wish without authentication', async () => {
    vi.mocked(getPublicWish).mockResolvedValue({
      id: 'wish-1',
      owner: { handle: 'sam', full_name: 'Sam' },
      title: 'Headphones',
      description: 'Noise cancelling',
      category: 'electronics',
      priority: 1,
      purchase_url: 'https://example.com/headphones',
      image_url: null,
      currency: 'INR',
      listed_amount: 129950,
      target_amount: 136448,
      visibility: 'PUBLIC',
      status: 'OPEN',
      created_at: '2026-12-15T00:00:00Z',
      updated_at: '2026-12-15T00:00:00Z',
      published_at: '2026-12-15T00:00:00Z',
    })
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/w/wish-1']}>
          <Routes>
            <Route path="/w/:id" element={<PublicWish />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Headphones' })).toBeTruthy()
    expect(screen.getByText('₹1,299.50')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'View at the store' }).getAttribute('rel'),
    ).toBe('noopener noreferrer nofollow')
  })

  it('shows the same generic message for hidden or missing wishes', async () => {
    vi.mocked(getPublicWish).mockRejectedValue(
      new ApiError(404, 'Wish not found'),
    )
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/w/hidden-id']}>
          <Routes>
            <Route path="/w/:id" element={<PublicWish />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Wish not found.',
    )
  })
})
