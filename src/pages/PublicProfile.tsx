import { useQuery } from '@tanstack/react-query'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { getPublicProfile, getPublicWishes } from '../api/public'
import { WishCard } from '../components/WishCard'

export function PublicProfile() {
  const { handle = '' } = useParams()
  const profileQuery = useQuery({
    queryKey: ['public-profile', handle],
    queryFn: () => getPublicProfile(handle),
  })
  const wishesQuery = useInfiniteQuery({
    queryKey: ['public-wishes', handle],
    queryFn: ({ pageParam }) => getPublicWishes(handle, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  })
  const wishes = wishesQuery.data?.pages.flatMap((page) => page.items) ?? []

  if (profileQuery.isLoading) return <p className="public-loading">Loading...</p>
  if (profileQuery.isError || !profileQuery.data) {
    return <p className="public-not-found">Profile not found.</p>
  }

  return (
    <main className="public-page">
      <section className="public-profile-heading">
        <p className="eyebrow">@{profileQuery.data.handle}</p>
        <h1>{profileQuery.data.full_name}</h1>
        {profileQuery.data.bio && <p>{profileQuery.data.bio}</p>}
      </section>
      <section>
        <h2>Public wishes</h2>
        {wishesQuery.isSuccess && wishes.length === 0 && (
          <p>No public wishes yet.</p>
        )}
        <div className="wish-grid">
          {wishes.map((wish) => (
            <WishCard key={wish.id} wish={wish} publicView />
          ))}
        </div>
        {wishesQuery.hasNextPage && (
          <button
            className="secondary-button load-more-button"
            type="button"
            disabled={wishesQuery.isFetchingNextPage}
            onClick={() => wishesQuery.fetchNextPage()}
          >
            {wishesQuery.isFetchingNextPage ? 'Loading...' : 'Load more'}
          </button>
        )}
      </section>
    </main>
  )
}
