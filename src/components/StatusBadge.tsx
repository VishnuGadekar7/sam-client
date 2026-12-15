import type { WishStatus } from '../api/wishes'

const LABELS: Record<WishStatus, string> = {
  DRAFT: 'DRAFT',
  OPEN: 'OPEN',
  TAKEN_DOWN: 'TAKEN_DOWN',
}

export function StatusBadge({ status }: { status: WishStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{LABELS[status]}</span>
}
