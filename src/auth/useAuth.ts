import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/client'
import { getMe, type AuthUser } from '../api/auth'

const ME_QUERY_KEY = ['me'] as const

export function useAuth() {
  const queryClient = useQueryClient()
  const query = useQuery<AuthUser | null>({
    queryKey: ME_QUERY_KEY,
    queryFn: async () => {
      try {
        return await getMe()
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null
        }

        throw error
      }
    },
    retry: false,
  })

  return {
    user: query.data,
    isLoading: query.isLoading,
    setUser: (user: AuthUser | null) =>
      queryClient.setQueryData(ME_QUERY_KEY, user),
  }
}
