import { Chip, StatusDot, Tag } from '@/components/ui';
import type { PayState } from '@/features/rooms/room-view';

/** Payment status badge (sample data until billing exists). */
export function PayBadge({ state }: { state: PayState }) {
  if (state.kind === 'none') return <Chip><StatusDot status="empty" />Belum ditagih</Chip>;
  if (state.kind === 'late') return <Tag tone="danger">Telat {state.days} hari</Tag>;
  if (state.kind === 'due') return <Chip><StatusDot status="due" />Belum bayar</Chip>;
  if (state.kind === 'repair') return <Chip tone="primary">Perbaikan</Chip>;
  return <Chip><StatusDot status="paid" />Lunas</Chip>;
}
