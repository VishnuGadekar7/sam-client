import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCategories, getWishes, type Wish } from '../api/wishes'
import { Dashboard } from './Dashboard'

vi.mock('../api/wishes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/wishes')>()
  return {
    ...actual,
    getCategories: vi.fn(),
    getWishes: vi.fn(),
  }
})

const wish: Wish = {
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
  visibility: 'PRIVATE',
  status: 'DRAFT',
  created_at: '2026-12-15T00:00:00Z',
  updated_at: '2026-12-15T00:00:00Z',
  published_at: null,
}

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.mocked(getCategories).mockReset()
    vi.mocked(getWishes).mockReset()
    vi.mocked(getCategories).mockResolvedValue([
      { slug: 'electronics', label: 'Electronics' },
      { slug: 'books', label: 'Books' },
    ])
  })

  it('shows an empty state when there are no wishes', async () => {
    vi.mocked(getWishes).mockResolvedValue({ items: [], next_cursor: null })
    renderDashboard()

    expect(await screen.findByRole('heading', { name: 'No wishes yet' })).toBeTruthy()
  })

  it('applies status and category filters', async () => {
    vi.mocked(getWishes).mockResolvedValue({ items: [], next_cursor: null })
    const user = userEvent.setup()
    renderDashboard()

    await screen.findByRole('option', { name: 'Electronics' })
    await user.selectOptions(screen.getByLabelText('Status'), 'OPEN')
    await user.selectOptions(screen.getByLabelText('Category'), 'electronics')

    expect(getWishes).toHaveBeenCalledWith({
      status: 'OPEN',
      category: 'electronics',
      limit: 20,
      cursor: undefined,
    })
  })

  it('loads the next cursor page', async () => {
    vi.mocked(getWishes)
      .mockResolvedValueOnce({ items: [wish], next_cursor: 'next-page' })
      .mockResolvedValueOnce({ items: [], next_cursor: null })
    const user = userEvent.setup()
    renderDashboard()

    await screen.findByRole('heading', { name: 'Headphones' })
    await user.click(screen.getByRole('button', { name: 'Load more' }))

    await vi.waitFor(() =>
      expect(getWishes).toHaveBeenCalledWith(
        expect.objectContaining({ cursor: 'next-page' }),
      ),
    )
  })
})
