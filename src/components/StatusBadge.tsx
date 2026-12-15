import type { WishStatus } from '../api/wishes'

const LABELS: Record<WishStatus, string> = {
  DRAFT: 'Draft',
  OPEN: 'Published',
  TAKEN_DOWN: 'Taken down',
}

export function StatusBadge({ status }: { status: WishStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{LABELS[status]}</span>
}
