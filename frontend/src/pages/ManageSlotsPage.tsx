// The administrator page to manage slots.
import { useCallback, useState } from 'react'
import { api, messageOf } from '../api'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Notice } from '../components/Notice'
import { type Filters, SlotFilters } from '../components/SlotFilters'
import { SlotForm } from '../components/SlotForm'
import type { Slot } from '../types'
import { usePolling } from '../usePolling'

export function ManageSlotsPage() {
  const [filters, setFilters] = useState<Filters>({ areaId: '', status: '' })
  const [form, setForm] = useState<{ slot: Slot | null } | null>(null)
  const [toRemove, setToRemove] = useState<Slot | null>(null)
  const [notice, setNotice] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)

  const load = useCallback(() => api.slots(filters.areaId, filters.status), [filters])
  const { data: slots, error, refresh } = usePolling(load)

  async function run(action: () => Promise<unknown>, successText: string) {
    setNotice(null)
    try {
      await action()
      setNotice({ kind: 'success', text: successText })
    } catch (e) {
      setNotice({ kind: 'error', text: messageOf(e) })
    }
    await refresh()
  }

  function toggleStatus(slot: Slot) {
    const next = slot.status === 'AVAILABLE' ? 'OCCUPIED' : 'AVAILABLE'
    run(() => api.setStatus(slot.id, next), `Slot ${slot.slotNumber} is now ${next.toLowerCase()}`)
  }

  function remove(slot: Slot) {
    setToRemove(null)
    run(() => api.removeSlot(slot.id), `Slot ${slot.slotNumber} removed`)
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage slots</h1>
        <button className="btn-primary" onClick={() => setForm({ slot: null })}>Add slot</button>
      </div>
      {error && <Notice kind="error" text="Could not load slots, retrying" />}
      {notice && <Notice {...notice} />}

      {form && (
        <SlotForm
          key={form.slot?.id ?? 'new'}
          slot={form.slot}
          onCancel={() => setForm(null)}
          onSaved={(text) => {
            setForm(null)
            setNotice({ kind: 'success', text })
            refresh()
          }}
        />
      )}

      <SlotFilters filters={filters} onChange={setFilters} />

      {!slots && !error && <p>Loading slots…</p>}
      {slots?.length === 0 && <p className="card">No slots match</p>}
      {slots && slots.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-600">
              <tr>
                <th className="py-2 pr-4 font-medium">Slot</th>
                <th className="py-2 pr-4 font-medium">Area</th>
                <th className="py-2 pr-4 font-medium">For</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={slot.id} className="border-t border-slate-200">
                  <td className="py-2 pr-4 font-semibold whitespace-nowrap">{slot.slotNumber}</td>
                  <td className="py-2 pr-4">{slot.areaName}</td>
                  <td className="py-2 pr-4">{slot.designation === 'STAFF' ? 'Staff' : 'Students'}</td>
                  <td className={`py-2 pr-4 font-medium ${slot.status === 'AVAILABLE' ? 'text-green-700' : 'text-slate-600'}`}>
                    {slot.status === 'AVAILABLE' ? 'Available' : 'Occupied'}
                  </td>
                  <td className="flex gap-2 py-2 whitespace-nowrap">
                    <button className="btn-plain" onClick={() => toggleStatus(slot)}>
                      {slot.status === 'AVAILABLE' ? 'Mark occupied' : 'Mark available'}
                    </button>
                    <button className="btn-plain" onClick={() => setForm({ slot })}>Edit</button>
                    <button className="btn-plain text-red-700" onClick={() => setToRemove(slot)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toRemove && (
        <ConfirmDialog
          title={`Remove slot ${toRemove.slotNumber}?`}
          text={
            toRemove.status === 'OCCUPIED'
              ? 'Warning: this slot is occupied right now. Removing it cannot be undone.'
              : 'Removing a slot cannot be undone.'
          }
          confirmLabel="Remove slot"
          onConfirm={() => remove(toRemove)}
          onCancel={() => setToRemove(null)}
        />
      )}
    </>
  )
}
