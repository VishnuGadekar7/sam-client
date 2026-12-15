import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import {
  changePassword,
  getProfile,
  updateProfile,
  type ProfileUpdate,
} from '../api/profile'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'

type ProfileForm = {
  full_name: string
  handle: string
  bio: string
  default_currency: 'INR' | 'USD'
  default_visibility: 'PUBLIC' | 'FRIENDS' | 'PRIVATE'
}

type PasswordForm = {
  current_password: string
  new_password: string
}

export function Profile() {
  const queryClient = useQueryClient()
  const { user, setUser } = useAuth()
  const [message, setMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const profileQuery = useQuery({ queryKey: ['profile'], queryFn: getProfile })
  const profileForm = useForm<ProfileForm>()
  const passwordForm = useForm<PasswordForm>()
  const resetProfile = profileForm.reset

  const profileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(['profile'], profile)
      if (user) {
        setUser({ ...user, full_name: profile.full_name })
      }
      setMessage('Profile saved.')
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        profileForm.setError('handle', { message: error.message })
      } else {
        profileForm.setError('root.server', {
          message:
            error instanceof ApiError
              ? error.message
              : 'Could not save your profile.',
        })
      }
    },
  })

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      passwordForm.reset()
      setPasswordMessage('Password changed. Other sessions were signed out.')
    },
    onError: (error) => {
      passwordForm.setError('root.server', {
        message:
          error instanceof ApiError
            ? error.message
            : 'Could not change your password.',
      })
    },
  })

  useEffect(() => {
    const profile = profileQuery.data
    if (!profile) return
    resetProfile({
      full_name: profile.full_name,
      handle: profile.handle,
      bio: profile.bio ?? '',
      default_currency: profile.default_currency,
      default_visibility: profile.default_visibility,
    })
  }, [profileQuery.data, resetProfile])

  if (profileQuery.isLoading) return <p>Loading profile...</p>
  if (profileQuery.isError || !profileQuery.data) {
    return <p className="alert">Profile not found.</p>
  }

  const profile = profileQuery.data

  function saveProfile(values: ProfileForm) {
    const input: ProfileUpdate = {
      ...values,
      bio: values.bio || null,
    }
    profileMutation.mutate(input)
  }

  return (
    <div className="profile-layout">
      <section className="content-card">
        <p className="eyebrow">Your identity</p>
        <h1>Profile</h1>
        <p className="subtitle">{profile.email}</p>
        <form onSubmit={profileForm.handleSubmit(saveProfile)}>
          <div className="field">
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              {...profileForm.register('full_name', { required: true })}
            />
          </div>
          <div className="field">
            <label htmlFor="profile-handle">Handle</label>
            <input
              id="profile-handle"
              aria-invalid={Boolean(profileForm.formState.errors.handle)}
              aria-describedby={
                profileForm.formState.errors.handle
                  ? 'profile-handle-error'
                  : undefined
              }
              {...profileForm.register('handle', {
                required: true,
                pattern: /^[a-z0-9_]{3,30}$/,
              })}
            />
            {profileForm.formState.errors.handle && (
              <p
                className="field-error"
                id="profile-handle-error"
                role="alert"
              >
                {profileForm.formState.errors.handle.message}
              </p>
            )}
            <p className="form-note">Your public address: /u/{profile.handle}</p>
          </div>
          <div className="field">
            <label htmlFor="profile-bio">Bio</label>
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={160}
              {...profileForm.register('bio')}
            />
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="profile-currency">Default currency</label>
              <select
                id="profile-currency"
                {...profileForm.register('default_currency')}
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="profile-visibility">Default visibility</label>
              <select
                id="profile-visibility"
                {...profileForm.register('default_visibility')}
              >
                <option value="PUBLIC">Public</option>
                <option value="FRIENDS">Friends</option>
                <option value="PRIVATE">Private</option>
              </select>
            </div>
          </div>
          {profileForm.formState.errors.root?.server && (
            <p className="alert" role="alert">
              {profileForm.formState.errors.root.server.message}
            </p>
          )}
          {message && <p className="success-message">{message}</p>}
          <button
            className="primary-button"
            type="submit"
            disabled={profileMutation.isPending}
          >
            Save profile
          </button>
        </form>
      </section>

      <section className="content-card">
        <h2>Change password</h2>
        <form
          onSubmit={passwordForm.handleSubmit((values) =>
            passwordMutation.mutate(values),
          )}
        >
          <div className="field">
            <label htmlFor="current-password">Current password</label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              {...passwordForm.register('current_password', { required: true })}
            />
          </div>
          <div className="field">
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              {...passwordForm.register('new_password', {
                required: true,
                minLength: 8,
                maxLength: 128,
              })}
            />
          </div>
          {passwordForm.formState.errors.root?.server && (
            <p className="alert" role="alert">
              {passwordForm.formState.errors.root.server.message}
            </p>
          )}
          {passwordMessage && (
            <p className="success-message">{passwordMessage}</p>
          )}
          <button
            className="primary-button"
            type="submit"
            disabled={passwordMutation.isPending}
          >
            Change password
          </button>
        </form>
      </section>
    </div>
  )
}
