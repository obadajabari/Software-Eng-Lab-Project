// The main page for students and staff: the slots, grouped by area.
import { useCallback, useState } from 'react'
import { api } from '../api'
import { Notice } from '../components/Notice'
import { SlotCard } from '../components/SlotCard'
import { type Filters, SlotFilters } from '../components/SlotFilters'
import { usePolling } from '../usePolling'

export function SlotsPage() {
  const [filters, setFilters] = useState<Filters>({ areaId: '', status: '' })

  const load = useCallback(() => api.slots(filters.areaId, filters.status), [filters])
  const { data, error } = usePolling(load)

  const slots = data ?? []
  const areaNames = [...new Set(slots.map((slot) => slot.areaName))]

  return (
    <>
      <h1 className="text-2xl font-bold">Parking slots</h1>
      {error && <Notice kind="error" text="Could not load slots, retrying" />}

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
                <SlotCard key={slot.id} slot={slot} />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
