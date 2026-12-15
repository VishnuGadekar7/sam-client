import { Link } from 'react-router'
import type { Wish } from '../api/wishes'
import { formatMoney } from '../utils/money'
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
      <WishImage src={wish.image_url} alt={wish.title} />
      <div className="wish-card-content">
        <div className="wish-card-heading">
          <StatusBadge status={wish.status} />
          <span className="visibility-label">{wish.visibility.toLowerCase()}</span>
        </div>
        <h2>{wish.title}</h2>
        <p className="wish-price">{formatMoney(wish.listed_amount, wish.currency)}</p>
        <Link to={publicView ? `/w/${wish.id}` : `/app/wishes/${wish.id}`}>
          View wish
        </Link>
      </div>
    </article>
  )
}
