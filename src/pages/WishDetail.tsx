import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import {
  deleteWish,
  getWish,
  publishWish,
  takeDownWish,
} from '../api/wishes'
import { StatusBadge } from '../components/StatusBadge'
import { WishImage } from '../components/WishImage'
import { formatMoney } from '../utils/money'
import { getSafeExternalUrl } from '../utils/wishes'

export function WishDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState(
    (location.state as { message?: string } | null)?.message ?? '',
  )
  const query = useQuery({
    queryKey: ['wish', id],
    queryFn: () => getWish(id),
  })
  const mutation = useMutation({
    mutationFn: async (action: 'publish' | 'take-down' | 'delete') => {
      if (action === 'publish') return publishWish(id)
      if (action === 'take-down') return takeDownWish(id)
      await deleteWish(id)
      return null
    },
    onSuccess: (wish) => {
      queryClient.invalidateQueries({ queryKey: ['wishes'] })
      if (wish) {
        queryClient.setQueryData(['wish', id], wish)
        setMessage(
          wish.status === 'OPEN'
            ? 'Wish published.'
            : 'Wish taken down.',
        )
      } else {
        navigate('/app', {
          replace: true,
          state: { message: 'Wish deleted.' },
        })
      }
    },
    onError: () => {
      setMessage('Could not update this wish. Please try again.')
    },
  })

  if (query.isLoading) return <p>Loading wish...</p>
  if (query.isError || !query.data) {
    return <p className="alert">Wish not found.</p>
  }

  const wish = query.data
  const purchaseUrl = getSafeExternalUrl(wish.purchase_url)
  const canDelete = wish.status === 'DRAFT' || wish.status === 'TAKEN_DOWN'
  const canEdit = wish.status !== 'TAKEN_DOWN'
  const publicLink = `${window.location.origin}/w/${wish.id}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicLink)
      setMessage('Public link copied.')
    } catch {
      setMessage('Could not copy the link. Copy it from the address bar.')
    }
  }

  return (
    <article className="detail-layout">
      <WishImage src={wish.image_url} alt={wish.title} />
      <div className="detail-content">
        <StatusBadge status={wish.status} />
        <h1>{wish.title}</h1>
        {message && <p className="success-message">{message}</p>}
        <p className="wish-price">{formatMoney(wish.listed_amount, wish.currency)}</p>
        {wish.description && <p>{wish.description}</p>}
        <dl>
          <div>
            <dt>Category</dt>
            <dd>{wish.category}</dd>
          </div>
          <div>
            <dt>Priority</dt>
            <dd>{['High', 'Medium', 'Low'][wish.priority - 1]}</dd>
          </div>
          <div>
            <dt>Visibility</dt>
            <dd>{wish.visibility.toLowerCase()}</dd>
          </div>
        </dl>
        {purchaseUrl && (
            <a
              href={purchaseUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              View at the store
            </a>
          )}
        <div className="button-row">
          {canEdit && (
            <Link className="secondary-link" to={`/app/wishes/${id}/edit`}>
              Edit
            </Link>
          )}
          {wish.status === 'DRAFT' && (
            <button
              type="button"
              onClick={() => mutation.mutate('publish')}
              disabled={mutation.isPending}
            >
              Publish
            </button>
          )}
          {wish.status === 'OPEN' && (
            <button
              type="button"
              onClick={() => mutation.mutate('take-down')}
              disabled={mutation.isPending}
            >
              Take down
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              className="danger-button"
              onClick={() => mutation.mutate('delete')}
              disabled={mutation.isPending}
            >
              Delete
            </button>
          )}
          {wish.status === 'OPEN' && wish.visibility === 'PUBLIC' && (
            <button type="button" onClick={copyLink}>
              Copy link
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
