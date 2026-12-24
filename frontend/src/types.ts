// The shapes of the data that the API sends.
export type Role = 'STUDENT' | 'STAFF' | 'ADMIN'
export type Designation = 'STUDENT' | 'STAFF'
export type SlotStatus = 'AVAILABLE' | 'OCCUPIED'

export interface User {
  id: number
  fullName: string
  role: Role
}

export interface Area {
  id: number
  name: string
}

export interface Slot {
  id: number
  slotNumber: string
  areaId: number
  areaName: string
  designation: Designation
  status: SlotStatus
  occupiedByMe?: boolean
}

export interface SlotInput {
  areaId: number
  slotNumber: string
  designation: Designation
}

export interface Dashboard {
  total: number
  available: number
  occupied: number
  occupancyPct: number
  areas: { id: number; name: string; total: number; available: number; occupied: number }[]
}
