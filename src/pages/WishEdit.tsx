import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { getWish, updateWish, type WishInput } from '../api/wishes'
import { WishForm } from '../components/WishForm'

export function WishEdit() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['wish', id],
    queryFn: () => getWish(id),
  })
  const mutation = useMutation({
    mutationFn: (input: WishInput) => updateWish(id, input),
    onSuccess: (wish) => {
      queryClient.setQueryData(['wish', id], wish)
      queryClient.invalidateQueries({ queryKey: ['wishes'] })
      navigate(`/app/wishes/${id}`, {
        state: { message: 'Wish changes saved.' },
      })
    },
  })

  if (query.isLoading) return <p>Loading wish...</p>
  if (query.isError || !query.data) {
    return <p className="alert">Wish not found.</p>
  }

  if (query.data.status === 'TAKEN_DOWN') {
    return (
      <p className="alert" role="alert">
        This wish cannot be edited after it has been taken down.
      </p>
    )
  }

  return (
    <section className="content-card">
      <p className="eyebrow">Edit wish</p>
      <h1>{query.data.title}</h1>
      <WishForm
        initialWish={query.data}
        onSubmit={mutation.mutateAsync}
        submitLabel="Save changes"
      />
    </section>
  )
}
