import type { WishCategory } from '../api/wishes'

export const CATEGORY_LABELS: Record<WishCategory, string> = {
  electronics: 'Electronics',
  fashion: 'Fashion',
  home: 'Home',
  books: 'Books',
  beauty: 'Beauty',
  sports: 'Sports',
  toys: 'Toys',
  food: 'Food',
  other: 'Other',
}

export function getSafeExternalUrl(value: string | null): string | null {
  if (!value) return null

  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}
