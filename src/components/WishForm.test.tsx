import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCategories, previewLink } from '../api/wishes'
import { WishForm } from './WishForm'

vi.mock('../api/wishes', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/wishes')>()
  return {
    ...actual,
    getCategories: vi.fn(),
    previewLink: vi.fn(),
  }
})

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const onSubmit = vi.fn().mockResolvedValue({})

  render(
    <QueryClientProvider client={queryClient}>
      <WishForm onSubmit={onSubmit} submitLabel="Save draft" />
    </QueryClientProvider>,
  )

  return onSubmit
}

describe('WishForm', () => {
  beforeEach(() => {
    vi.mocked(getCategories).mockReset()
    vi.mocked(previewLink).mockReset()
    vi.mocked(getCategories).mockResolvedValue([
      { slug: 'electronics', label: 'Electronics' },
    ])
  })

  it.each([
    [
      'ok',
      'We filled in what we found. Please check the price.',
    ],
    [
      'partial',
      'We found some details. Please fill in the rest.',
    ],
    [
      'unavailable',
      'We could not read this link. You can still enter the details yourself.',
    ],
  ] as const)('shows the %s preview message', async (status, message) => {
    vi.mocked(previewLink).mockResolvedValue({
      status,
      title: status === 'unavailable' ? null : 'Preview title',
      image_url: null,
      price_minor: status === 'ok' ? 129950 : null,
      currency: status === 'ok' ? 'INR' : null,
      site_name: 'example.com',
    })
    const user = userEvent.setup()
    renderForm()

    await user.type(
      screen.getByLabelText('Product link'),
      'https://example.com/product',
    )
    await user.click(screen.getByRole('button', { name: 'Fetch details' }))

    expect(await screen.findByText(message)).toBeTruthy()
    if (status !== 'unavailable') {
      expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe(
        'Preview title',
      )
    }
  })

  it('allows manual entry when preview is unavailable', async () => {
    vi.mocked(previewLink).mockResolvedValue({
      status: 'unavailable',
      title: null,
      image_url: null,
      price_minor: null,
      currency: null,
      site_name: null,
    })
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(
      screen.getByLabelText('Product link'),
      'https://example.com/product',
    )
    await user.click(screen.getByRole('button', { name: 'Fetch details' }))
    await screen.findByText(
      'We could not read this link. You can still enter the details yourself.',
    )
    await user.type(screen.getByLabelText('Title'), 'Manual wish')
    await user.type(screen.getByLabelText('Price'), '1299.50')
    await user.click(screen.getByRole('button', { name: 'Save draft' }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Manual wish',
        listed_amount: 129950,
        price_source: 'MANUAL',
      }),
    )
  })

  it('does not overwrite fields the user has edited', async () => {
    vi.mocked(previewLink).mockResolvedValue({
      status: 'ok',
      title: 'Preview title',
      image_url: null,
      price_minor: 129950,
      currency: 'INR',
      site_name: 'example.com',
    })
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(screen.getByLabelText('Title'), 'My title')
    await user.type(screen.getByLabelText('Price'), '999.00')
    await user.type(
      screen.getByLabelText('Product link'),
      'https://example.com/product',
    )
    await user.click(screen.getByRole('button', { name: 'Fetch details' }))

    await screen.findByText(
      'We filled in what we found. Please check the price.',
    )
    expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe(
      'My title',
    )
    expect((screen.getByLabelText('Price') as HTMLInputElement).value).toBe(
      '999.00',
    )

    await user.click(screen.getByRole('button', { name: 'Save draft' }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ price_source: 'MANUAL' }),
    )
  })

  it('marks a saved price as preview-sourced when it remains unchanged', async () => {
    vi.mocked(previewLink).mockResolvedValue({
      status: 'ok',
      title: 'Preview title',
      image_url: null,
      price_minor: 129950,
      currency: 'INR',
      site_name: 'example.com',
    })
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(
      screen.getByLabelText('Product link'),
      'https://example.com/product',
    )
    await user.click(screen.getByRole('button', { name: 'Fetch details' }))
    await screen.findByText(
      'We filled in what we found. Please check the price.',
    )
    await user.click(screen.getByRole('button', { name: 'Save draft' }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        listed_amount: 129950,
        price_source: 'LINK_PREVIEW',
      }),
    )
  })
})
