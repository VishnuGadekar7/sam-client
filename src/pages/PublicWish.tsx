import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { getPublicWish } from '../api/public'
import { ApiError } from '../api/client'
import { StatusBadge } from '../components/StatusBadge'
import { WishImage } from '../components/WishImage'
import { formatMoney } from '../utils/money'
import { getSafeExternalUrl } from '../utils/wishes'

export function PublicWish() {
  const { id = '' } = useParams()
  const query = useQuery({
    queryKey: ['public-wish', id],
    queryFn: () => getPublicWish(id),
  })

  if (query.isLoading) return <p className="public-loading">Loading wish...</p>
  if (query.isError) {
    const message =
      query.error instanceof ApiError && query.error.status === 404
        ? 'Wish not found.'
        : 'Could not load this wish. Please try again.'
    return (
      <p className="public-not-found" role="alert">
        {message}
      </p>
    )
  }
  if (!query.data) {
    return <p className="public-not-found">Wish not found.</p>
  }

  const wish = query.data
  const purchaseUrl = getSafeExternalUrl(wish.purchase_url)
  return (
    <main className="public-page">
      <article className="public-wish">
        <WishImage src={wish.image_url} alt={wish.title} />
        <div>
          <StatusBadge status={wish.status} />
          <p className="eyebrow">A wish from {wish.owner.full_name}</p>
          <h1>{wish.title}</h1>
          <p className="wish-price">
            {formatMoney(wish.listed_amount, wish.currency)}
          </p>
          {wish.description && <p>{wish.description}</p>}
          {purchaseUrl && (
            <a
              className="primary-link"
              href={purchaseUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              View at the store
            </a>
          )}
        </div>
      </article>
    </main>
  )
}
