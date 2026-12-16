import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  getCategories,
  previewLink,
  type Currency,
  type Wish,
  type WishCategory,
  type WishInput,
  type WishVisibility,
} from '../api/wishes'
import { ApiError } from '../api/client'
import { decimalToMinorUnits, minorUnitsToDecimal } from '../utils/money'

type FormValues = {
  title: string
  description: string
  category: WishCategory
  priority: '1' | '2' | '3'
  purchase_url: string
  image_url: string
  currency: Currency
  price: string
  visibility: WishVisibility
}

type WishFormProps = {
  initialWish?: Wish
  onSubmit: (input: WishInput) => Promise<Wish>
  submitLabel: string
}

export function WishForm({
  initialWish,
  onSubmit,
  submitLabel,
}: WishFormProps) {
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })
  const [previewMessage, setPreviewMessage] = useState('')
  const [serverError, setServerError] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<FormValues>({
    defaultValues: {
      title: initialWish?.title ?? '',
      description: initialWish?.description ?? '',
      category: initialWish?.category ?? 'other',
      priority: String(initialWish?.priority ?? 2) as '1' | '2' | '3',
      purchase_url: initialWish?.purchase_url ?? '',
      image_url: initialWish?.image_url ?? '',
      currency: initialWish?.currency ?? 'INR',
      price: initialWish
        ? minorUnitsToDecimal(initialWish.listed_amount)
        : '',
      visibility: initialWish?.visibility ?? 'FRIENDS',
    },
  })

  const previewMutation = useMutation({
    mutationFn: previewLink,
    onSuccess: (preview) => {
      if (!dirtyFields.title && preview.title) {
        setValue('title', preview.title)
      }
      if (!dirtyFields.image_url && preview.image_url) {
        setValue('image_url', preview.image_url)
      }
      if (
        !dirtyFields.price &&
        preview.price_minor !== null &&
        preview.currency
      ) {
        setValue(
          'price',
          minorUnitsToDecimal(preview.price_minor),
        )
        setValue('currency', preview.currency)
      }

      const messages = {
        ok: 'We filled in what we found. Please check the price.',
        partial: 'We found some details. Please fill in the rest.',
        unavailable:
          'We could not read this link. You can still enter the details yourself.',
      }
      setPreviewMessage(messages[preview.status])
    },
    onError: () => {
      setPreviewMessage(
        'We could not read this link. You can still enter the details yourself.',
      )
    },
  })

  async function save(values: FormValues) {
    setServerError('')
    try {
      const listedAmount = decimalToMinorUnits(values.price)
      await onSubmit({
        title: values.title,
        description: values.description || null,
        category: values.category,
        priority: Number(values.priority) as 1 | 2 | 3,
        purchase_url: values.purchase_url || null,
        image_url: values.image_url || null,
        currency: values.currency,
        listed_amount: listedAmount,
        visibility: values.visibility,
        price_source:
          previewMutation.data?.status === 'ok' &&
          previewMutation.data.price_minor !== null &&
          previewMutation.data.currency !== null &&
          !dirtyFields.price &&
          !dirtyFields.currency
            ? 'LINK_PREVIEW'
            : 'MANUAL',
      })
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Something went wrong. Please try again.',
      )
    }
  }

  return (
    <form className="wish-form" onSubmit={handleSubmit(save)} noValidate>
      <div className="field preview-field">
        <label htmlFor="preview-url">Product link</label>
        <div className="inline-action">
          <input
            id="preview-url"
            type="url"
            value={previewUrl}
            onChange={(event) => setPreviewUrl(event.target.value)}
            placeholder="https://..."
          />
          <button
            className="secondary-button"
            type="button"
            disabled={!previewUrl || previewMutation.isPending}
            onClick={() => {
              setValue('purchase_url', previewUrl)
              previewMutation.mutate(previewUrl)
            }}
          >
            {previewMutation.isPending ? 'Fetching...' : 'Fetch details'}
          </button>
        </div>
        {previewMessage && <p className="form-note">{previewMessage}</p>}
      </div>

      <div className="field">
        <label htmlFor="wish-title">Title</label>
        <input
          id="wish-title"
          {...register('title', {
            required: 'Title is required.',
            maxLength: 120,
          })}
        />
        {errors.title && <p className="field-error">{errors.title.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="wish-description">Description</label>
        <textarea
          id="wish-description"
          rows={4}
          {...register('description', { maxLength: 1000 })}
        />
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="wish-category">Category</label>
          <select
            id="wish-category"
            aria-invalid={categoriesQuery.isError}
            disabled={categoriesQuery.isLoading || categoriesQuery.isError}
            {...register('category')}
          >
            <option value="">Choose a category</option>
            {categoriesQuery.data?.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.label}
              </option>
            ))}
          </select>
          {categoriesQuery.isLoading && (
            <p className="form-note">Loading categories...</p>
          )}
          {categoriesQuery.isError && (
            <p className="field-error" role="alert">
              Could not load categories. Please try again.
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor="wish-priority">Priority</label>
          <select id="wish-priority" {...register('priority')}>
            <option value="1">High</option>
            <option value="2">Medium</option>
            <option value="3">Low</option>
          </select>
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="wish-currency">Currency</label>
          <select id="wish-currency" {...register('currency')}>
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="wish-price">Price</label>
          <input
            id="wish-price"
            inputMode="decimal"
            placeholder="1299.50"
            {...register('price', { required: 'Price is required.' })}
          />
          {errors.price && (
            <p className="field-error">{errors.price.message}</p>
          )}
        </div>
      </div>

      <div className="field">
        <label htmlFor="wish-image">Image URL</label>
        <input id="wish-image" type="url" {...register('image_url')} />
      </div>

      <div className="field">
        <label htmlFor="wish-purchase-url">Purchase URL</label>
        <input
          id="wish-purchase-url"
          type="url"
          {...register('purchase_url')}
        />
      </div>

      <fieldset>
        <legend>Visibility</legend>
        <label className="radio-option">
          <input type="radio" value="PUBLIC" {...register('visibility')} />
          <span>
            <strong>Public</strong>
            Anyone with the link can see the published wish.
          </span>
        </label>
        <label className="radio-option">
          <input type="radio" value="FRIENDS" {...register('visibility')} />
          <span>
            <strong>Friends</strong>
            Friends will see this when friend lists arrive. For now only you can
            see it.
          </span>
        </label>
        <label className="radio-option">
          <input type="radio" value="PRIVATE" {...register('visibility')} />
          <span>
            <strong>Private</strong>
            Only you can see this wish.
          </span>
        </label>
      </fieldset>

      {serverError && (
        <p className="alert" role="alert">
          {serverError}
        </p>
      )}

      <button
        className="primary-button"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}
