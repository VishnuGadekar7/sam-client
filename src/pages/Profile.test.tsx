import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { getProfile, updateProfile } from '../api/profile'
import { Profile } from './Profile'

vi.mock('../api/profile', () => ({
  getProfile: vi.fn(),
  updateProfile: vi.fn(),
  changePassword: vi.fn(),
}))

vi.mock('../api/auth', () => ({
  getMe: vi.fn(),
}))

const profile = {
  id: 'user-1',
  email: 'sam@example.com',
  full_name: 'Sam',
  handle: 'sam',
  bio: 'A short bio',
  default_currency: 'INR' as const,
  default_visibility: 'FRIENDS' as const,
}

function renderProfile() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity },
    },
  })
  queryClient.setQueryData(['me'], {
    id: 'user-1',
    email: 'sam@example.com',
    full_name: 'Sam',
  })

  render(
    <QueryClientProvider client={queryClient}>
      <Profile />
    </QueryClientProvider>,
  )

  return queryClient
}

describe('Profile', () => {
  beforeEach(() => {
    vi.mocked(getProfile).mockReset()
    vi.mocked(updateProfile).mockReset()
    vi.mocked(getProfile).mockResolvedValue(profile)
  })

  it('updates profile fields and the cached auth name', async () => {
    vi.mocked(updateProfile).mockResolvedValue({
      ...profile,
      full_name: 'Sam Updated',
      handle: 'sam_updated',
      default_currency: 'USD',
    })
    const queryClient = renderProfile()
    const user = userEvent.setup()

    await screen.findByDisplayValue('Sam')
    await user.clear(screen.getByLabelText('Full name'))
    await user.type(screen.getByLabelText('Full name'), 'Sam Updated')
    await user.clear(screen.getByLabelText('Handle'))
    await user.type(screen.getByLabelText('Handle'), 'sam_updated')
    await user.selectOptions(screen.getByLabelText('Default currency'), 'USD')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))

    expect(await screen.findByText('Profile saved.')).toBeTruthy()
    expect(vi.mocked(updateProfile).mock.calls[0][0]).toEqual({
      full_name: 'Sam Updated',
      handle: 'sam_updated',
      bio: 'A short bio',
      default_currency: 'USD',
      default_visibility: 'FRIENDS',
    })
    expect(queryClient.getQueryData(['me'])).toMatchObject({
      full_name: 'Sam Updated',
    })
  })

  it('shows a handle conflict under the handle field', async () => {
    vi.mocked(updateProfile).mockRejectedValue(
      new ApiError(409, 'That handle is already taken'),
    )
    const user = userEvent.setup()
    renderProfile()

    await screen.findByDisplayValue('sam')
    await user.clear(screen.getByLabelText('Handle'))
    await user.type(screen.getByLabelText('Handle'), 'taken_handle')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))

    expect(
      await screen.findByText('That handle is already taken'),
    ).toBeTruthy()
  })
})
