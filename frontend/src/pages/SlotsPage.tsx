// The main page for students and staff: the slots, grouped by area.
import { useCallback, useState } from 'react'
import { api, messageOf, session } from '../api'
import { Notice } from '../components/Notice'
import { SlotCard } from '../components/SlotCard'
import { type Filters, SlotFilters } from '../components/SlotFilters'
import type { Slot } from '../types'
import { usePolling } from '../usePolling'

export function SlotsPage() {
  const isStudent = session.user()?.role === 'STUDENT'
  const [filters, setFilters] = useState<Filters>({ areaId: '', status: '' })
  const [notice, setNotice] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [slots, mine] = await Promise.all([api.slots(filters.areaId, filters.status), api.mySlot()])
    return { slots, mine }
  }, [filters])
  const { data, error, refresh } = usePolling(load)

  async function run(action: () => Promise<Slot>, successText: string) {
    setBusy(true)
    setNotice(null)
    try {
      await action()
      setNotice({ kind: 'success', text: successText })
    } catch (e) {
      setNotice({ kind: 'error', text: messageOf(e) })
    }
    await refresh()
    setBusy(false)
  }

  function reasonNotToOccupy(slot: Slot) {
    if (isStudent && slot.designation === 'STAFF') return 'Reserved for staff'
    return ''
  }

  const mine = data?.mine
  const slots = data?.slots ?? []
  const areaNames = [...new Set(slots.map((slot) => slot.areaName))]

  return (
    <>
      <h1 className="text-2xl font-bold">Parking slots</h1>
      {error && <Notice kind="error" text="Could not load slots, retrying" />}
      {notice && <Notice {...notice} />}

      {mine && (
        <section className="sticky top-2 z-10 flex flex-wrap items-center gap-3 rounded-lg bg-blue-800 p-4 text-white">
          <p className="mr-auto text-lg">
            You are parked in slot <strong>{mine.slotNumber}</strong>, {mine.areaName}
          </p>
          <button className="btn bg-white text-blue-900 hover:bg-blue-50" disabled={busy} onClick={() => run(() => api.release(mine.id), 'Slot released')}>
            Release
          </button>
        </section>
      )}

      <SlotFilters filters={filters} onChange={setFilters} />

      {!data && !error && <p>Loading slots…</p>}
      {data && slots.length === 0 && (
        <p className="card">{filters.status === 'OCCUPIED' ? 'No occupied slots' : 'No available slots'}</p>
      )}
      {areaNames.map((areaName) => {
        const inArea = slots.filter((slot) => slot.areaName === areaName)
        const free = inArea.filter((slot) => slot.status === 'AVAILABLE').length
        return (
          <section key={areaName} className="card">
            <h2 className="mb-3 text-lg font-semibold">
              {areaName} <span className="text-sm font-normal text-slate-600">{free} available</span>
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {inArea.map((slot) => (
                <SlotCard
                  key={slot.id}
                  slot={slot}
                  busy={busy}
                  canOccupy={!mine}
                  reason={reasonNotToOccupy(slot)}
                  onOccupy={() => run(() => api.occupy(slot.id), `You are parked in slot ${slot.slotNumber}`)}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
