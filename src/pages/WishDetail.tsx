import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import {
  deleteWish,
  getWish,
  publishWish,
  takeDownWish,
} from '../api/wishes'
import { StatusBadge } from '../components/StatusBadge'
import { WishImage } from '../components/WishImage'
import { formatMoney } from '../utils/money'

export function WishDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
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
      } else {
        navigate('/app', { replace: true })
      }
    },
  })

  if (query.isLoading) return <p>Loading wish...</p>
  if (query.isError || !query.data) {
    return <p className="alert">Wish not found.</p>
  }

  const wish = query.data
  const canDelete = wish.status === 'DRAFT' || wish.status === 'TAKEN_DOWN'
  const canEdit = wish.status !== 'TAKEN_DOWN'
  const publicLink = `${window.location.origin}/w/${wish.id}`

  async function copyLink() {
    await navigator.clipboard.writeText(publicLink)
  }

  return (
    <article className="detail-layout">
      <WishImage src={wish.image_url} alt={wish.title} />
      <div className="detail-content">
        <StatusBadge status={wish.status} />
        <h1>{wish.title}</h1>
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
        {wish.purchase_url &&
          /^https?:\/\//i.test(wish.purchase_url) && (
            <a
              href={wish.purchase_url}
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
