// The form that adds or edits a slot.
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { api, messageOf } from '../api'
import type { Area, Designation, Slot } from '../types'
import { Notice } from './Notice'

interface Props {
  slot: Slot | null
  onSaved: (message: string) => void
  onCancel: () => void
}

export function SlotForm({ slot, onSaved, onCancel }: Props) {
  const [areas, setAreas] = useState<Area[]>([])
  const [areaId, setAreaId] = useState(slot ? String(slot.areaId) : '')
  const [slotNumber, setSlotNumber] = useState(slot?.slotNumber ?? '')
  const [designation, setDesignation] = useState<Designation>(slot?.designation ?? 'STUDENT')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    form.current?.scrollIntoView({ block: 'center' })
    api.areas().then(setAreas).catch((e) => setError(messageOf(e)))
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const input = { areaId: Number(areaId), slotNumber, designation }
    try {
      const saved = slot ? await api.updateSlot(slot.id, input) : await api.addSlot(input)
      onSaved(`Slot ${saved.slotNumber} ${slot ? 'updated' : 'added'}`)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <form ref={form} className="card space-y-3" onSubmit={submit}>
      <h2 className="font-semibold">{slot ? `Edit slot ${slot.slotNumber}` : 'Add a slot'}</h2>
      <Notice kind="error" text={error} />
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-medium">
          Parking area
          <select className="field mt-1" required value={areaId} onChange={(e) => setAreaId(e.target.value)}>
            <option value="" disabled>Choose an area</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>{area.name}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Slot number
          <input className="field mt-1" required maxLength={10} placeholder="A-13" value={slotNumber} onChange={(e) => setSlotNumber(e.target.value)} />
        </label>
        <label className="text-sm font-medium">
          For
          <select className="field mt-1" value={designation} onChange={(e) => setDesignation(e.target.value as Designation)}>
            <option value="STUDENT">Students</option>
            <option value="STAFF">Staff only</option>
          </select>
        </label>
      </div>
      <div className="flex gap-2">
        <button className="btn-primary" disabled={busy}>{slot ? 'Save changes' : 'Add slot'}</button>
        <button type="button" className="btn-plain" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
