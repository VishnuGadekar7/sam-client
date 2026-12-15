import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { createWish, type WishInput } from '../api/wishes'
import { WishForm } from '../components/WishForm'

export function WishCreate() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: createWish,
    onSuccess: (wish) => {
      queryClient.invalidateQueries({ queryKey: ['wishes'] })
      navigate(`/app/wishes/${wish.id}`, {
        replace: true,
        state: { message: 'Wish saved as a draft.' },
      })
    },
  })

  function save(input: WishInput) {
    return mutation.mutateAsync(input)
  }

  return (
    <section className="content-card">
      <p className="eyebrow">New wish</p>
      <h1>Create a wish</h1>
      <p className="subtitle">
        Save a draft with a title and price. Add the rest when you are ready.
      </p>
      <WishForm onSubmit={save} submitLabel="Save draft" />
    </section>
  )
}
