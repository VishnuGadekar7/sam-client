import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  deleteWish,
  getWish,
  publishWish,
  takeDownWish,
  type Wish,
  type WishStatus,
} from '../api/wishes'
import { WishDetail } from './WishDetail'

vi.mock('../api/wishes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/wishes')>()
  return {
    ...actual,
    getWish: vi.fn(),
    publishWish: vi.fn(),
    takeDownWish: vi.fn(),
    deleteWish: vi.fn(),
  }
})

function wish(status: WishStatus): Wish {
  return {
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
    status,
    created_at: '2026-12-15T00:00:00Z',
    updated_at: '2026-12-15T00:00:00Z',
    published_at: status === 'DRAFT' ? null : '2026-12-15T00:00:00Z',
  }
}

function renderDetail(status: WishStatus) {
  vi.mocked(getWish).mockResolvedValue(wish(status))
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/app/wishes/wish-1']}>
        <Routes>
          <Route path="/app/wishes/:id" element={<WishDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('WishDetail', () => {
  beforeEach(() => {
    vi.mocked(getWish).mockReset()
    vi.mocked(publishWish).mockReset()
    vi.mocked(takeDownWish).mockReset()
    vi.mocked(deleteWish).mockReset()
  })

  it('shows draft actions only', async () => {
    renderDetail('DRAFT')

    expect(await screen.findByRole('link', { name: 'Edit' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Publish' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Take down' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Copy link' })).toBeNull()
  })

  it('shows open actions only', async () => {
    renderDetail('OPEN')

    expect(await screen.findByRole('link', { name: 'Edit' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Take down' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull()
  })

  it('shows delete only for a taken-down wish', async () => {
    renderDetail('TAKEN_DOWN')

    expect(await screen.findByRole('button', { name: 'Delete' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Edit' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Take down' })).toBeNull()
  })
})
