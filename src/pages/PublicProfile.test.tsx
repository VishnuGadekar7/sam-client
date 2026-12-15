import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPublicProfile, getPublicWishes } from '../api/public'
import { PublicProfile } from './PublicProfile'

vi.mock('../api/public', () => ({
  getPublicProfile: vi.fn(),
  getPublicWishes: vi.fn(),
}))

describe('PublicProfile', () => {
  beforeEach(() => {
    vi.mocked(getPublicProfile).mockReset()
    vi.mocked(getPublicWishes).mockReset()
  })

  it('renders public profile data and wishes without authentication', async () => {
    vi.mocked(getPublicProfile).mockResolvedValue({
      handle: 'sam',
      full_name: 'Sam',
      bio: 'Making every gift meaningful.',
    })
    vi.mocked(getPublicWishes).mockResolvedValue({
      items: [
        {
          id: 'wish-1',
          owner: { handle: 'sam', full_name: 'Sam' },
          title: 'Headphones',
          description: null,
          category: 'electronics',
          priority: 1,
          purchase_url: null,
          image_url: null,
          currency: 'INR',
          listed_amount: 129950,
          target_amount: 136448,
          visibility: 'PUBLIC',
          status: 'OPEN',
          created_at: '2026-12-15T00:00:00Z',
          updated_at: '2026-12-15T00:00:00Z',
          published_at: '2026-12-15T00:00:00Z',
        },
      ],
      next_cursor: null,
    })
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/u/sam']}>
          <Routes>
            <Route path="/u/:handle" element={<PublicProfile />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Sam' })).toBeTruthy()
    expect(screen.getByText('Making every gift meaningful.')).toBeTruthy()
    expect(
      await screen.findByRole('heading', { name: 'Headphones' }),
    ).toBeTruthy()
  })
})
