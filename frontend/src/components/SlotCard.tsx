// One parking slot on the slots page.
import type { Slot } from '../types'

interface Props {
  slot: Slot
  canOccupy: boolean
  reason: string
  busy: boolean
  onOccupy: () => void
}

export function SlotCard({ slot, canOccupy, reason, busy, onOccupy }: Props) {
  const free = slot.status === 'AVAILABLE'
  let colors = 'border-slate-300 bg-slate-200 text-slate-600'
  if (free) colors = 'border-green-600 bg-white'
  if (slot.occupiedByMe) colors = 'border-blue-700 bg-blue-50'

  return (
    <li className={`flex flex-col gap-1 rounded-t-md border-x-4 border-t-4 p-3 ${colors}`}>
      <span className="text-xl font-bold">{slot.slotNumber}</span>
      <span className="text-sm">{slot.designation === 'STAFF' ? 'Staff only' : 'Student'}</span>
      <span className="text-sm font-medium">
        {slot.occupiedByMe ? 'Your car is here' : free ? 'Available' : 'Occupied'}
      </span>
      {free && canOccupy && !reason && (
        <button className="btn-primary mt-2" disabled={busy} onClick={onOccupy} aria-label={`Occupy ${slot.slotNumber}`}>
          Occupy
        </button>
      )}
      {free && canOccupy && reason && <span className="mt-2 text-xs text-slate-600">{reason}</span>}
    </li>
  )
}
