import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getWishes, type WishStatus } from '../api/wishes'
import { WishCard } from '../components/WishCard'

export function Dashboard() {
  const [status, setStatus] = useState<WishStatus | ''>('')
  const query = useQuery({
    queryKey: ['wishes', status],
    queryFn: () => getWishes({ status: status || undefined, limit: 20 }),
  })

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your collection</p>
          <h1>My wishes</h1>
        </div>
        <Link className="primary-link" to="/app/wishes/new">
          Add a wish
        </Link>
      </div>

      <div className="filter-row">
        <label htmlFor="wish-status-filter">Status</label>
        <select
          id="wish-status-filter"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as WishStatus | '')
          }
        >
          <option value="">All wishes</option>
          <option value="DRAFT">Drafts</option>
          <option value="OPEN">Published</option>
          <option value="TAKEN_DOWN">Taken down</option>
        </select>
      </div>

      {query.isLoading && <p>Loading wishes...</p>}
      {query.isError && <p className="alert">Could not load your wishes.</p>}
      {query.data?.items.length === 0 && (
        <div className="empty-state">
          <h2>No wishes yet</h2>
          <p>Add your first wish and choose what you would like to receive.</p>
          <Link className="primary-link" to="/app/wishes/new">
            Create your first wish
          </Link>
        </div>
      )}
      <div className="wish-grid">
        {query.data?.items.map((wish) => (
          <WishCard key={wish.id} wish={wish} />
        ))}
      </div>
    </section>
  )
}
