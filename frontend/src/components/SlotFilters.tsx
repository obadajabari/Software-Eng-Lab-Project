// The area and status filters.
import { useEffect, useState } from 'react'
import { api } from '../api'
import type { Area } from '../types'

export interface Filters {
  areaId: string
  status: string
}

interface Props {
  filters: Filters
  onChange: (filters: Filters) => void
}

export function SlotFilters({ filters, onChange }: Props) {
  const [areas, setAreas] = useState<Area[]>([])

  useEffect(() => {
    api.areas().then(setAreas).catch(() => {})
  }, [])

  return (
    <div className="flex flex-wrap gap-3">
      <label className="min-w-40 flex-1 text-sm font-medium sm:flex-none">
        Parking area
        <select
          className="field mt-1"
          value={filters.areaId}
          onChange={(e) => onChange({ ...filters, areaId: e.target.value })}
        >
          <option value="">All areas</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>{area.name}</option>
          ))}
        </select>
      </label>
      <label className="min-w-40 flex-1 text-sm font-medium sm:flex-none">
        Status
        <select
          className="field mt-1"
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
        >
          <option value="">Any status</option>
          <option value="AVAILABLE">Available</option>
          <option value="OCCUPIED">Occupied</option>
        </select>
      </label>
    </div>
  )
}
