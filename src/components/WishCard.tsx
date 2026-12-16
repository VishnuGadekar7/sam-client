import { Link } from 'react-router'
import type { Wish } from '../api/wishes'
import { formatMoney } from '../utils/money'
import { CATEGORY_LABELS } from '../utils/wishes'
import { StatusBadge } from './StatusBadge'
import { WishImage } from './WishImage'

export function WishCard({
  wish,
  publicView = false,
}: {
  wish: Wish
  publicView?: boolean
}) {
  return (
    <article className="wish-card">
      <div className="wish-card-media">
        <Link
          className="wish-card-image-link"
          to={publicView ? `/w/${wish.id}` : `/app/wishes/${wish.id}`}
          aria-label={`View wish: ${wish.title}`}
        >
          <WishImage src={wish.image_url} alt={wish.title} />
        </Link>
        <StatusBadge status={wish.status} />
        <span className="wish-media-price">
          {formatMoney(wish.listed_amount, wish.currency)}
        </span>
      </div>
      <div className="wish-card-content">
        <div className="wish-card-heading">
          <span className="wish-category">
            {CATEGORY_LABELS[wish.category]}
          </span>
          <span className="visibility-label">{wish.visibility.toLowerCase()}</span>
        </div>
        <h2>{wish.title}</h2>
        {wish.description && (
          <p className="wish-card-description">{wish.description}</p>
        )}
        <Link
          className="wish-card-link"
          to={publicView ? `/w/${wish.id}` : `/app/wishes/${wish.id}`}
        >
          View wish <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  )
}
