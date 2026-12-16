import { useState } from 'react'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router'
import {
  getCategories,
  getWishes,
  type WishCategory,
  type WishStatus,
} from '../api/wishes'
import { WishCard } from '../components/WishCard'

export function Dashboard() {
  const location = useLocation()
  const [status, setStatus] = useState<WishStatus | ''>('')
  const [category, setCategory] = useState<WishCategory | ''>('')
  const message = (location.state as { message?: string } | null)?.message
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })
  const query = useInfiniteQuery({
    queryKey: ['wishes', status, category],
    queryFn: ({ pageParam }) =>
      getWishes({
        status: status || undefined,
        category: category || undefined,
        limit: 20,
        cursor: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  })
  const wishes = query.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">A little joy, saved for later</p>
          <h1>My Wishes</h1>
          <p className="dashboard-intro">
            Keep the things you love in one thoughtful place.
          </p>
        </div>
        <Link className="primary-link dashboard-create-link" to="/app/wishes/new">
          <span aria-hidden="true">＋</span> Drop a wish
        </Link>
      </div>

      {message && <p className="success-message">{message}</p>}

      <div className="filter-row">
        <span className="filter-caption">Browse your wishes</span>
        <div>
          <label htmlFor="wish-status-filter">Status</label>
          <select
            id="wish-status-filter"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as WishStatus | '')
            }
          >
            <option value="">Every status</option>
            <option value="DRAFT">DRAFT</option>
            <option value="OPEN">OPEN</option>
            <option value="TAKEN_DOWN">TAKEN_DOWN</option>
          </select>
        </div>
        <div>
          <label htmlFor="wish-category-filter">Category</label>
          <select
            id="wish-category-filter"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as WishCategory | '')
            }
          >
            <option value="">All categories</option>
            {categoriesQuery.data?.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {query.isLoading && <p>Loading wishes...</p>}
      {query.isError && <p className="alert">Could not load your wishes.</p>}
      {query.isSuccess && wishes.length === 0 && (
        <div className="empty-state">
          <h2>No wishes yet</h2>
          <p>Add your first wish and choose what you would like to receive.</p>
          <Link className="primary-link" to="/app/wishes/new">
            Create your first wish
          </Link>
        </div>
      )}
      <div className="wish-grid">
        {wishes.map((wish) => (
          <WishCard key={wish.id} wish={wish} />
        ))}
      </div>
      {query.hasNextPage && (
        <button
          className="secondary-button load-more-button"
          type="button"
          disabled={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        >
          {query.isFetchingNextPage ? 'Loading...' : 'Load more'}
        </button>
      )}
    </section>
  )
}
