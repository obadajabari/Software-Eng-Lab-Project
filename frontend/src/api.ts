// All requests from the website to the API, and the saved login.
import type { Area, Dashboard, Role, Slot, SlotInput, SlotStatus, User } from './types'

const TOKEN_KEY = 'parking.token'
const USER_KEY = 'parking.user'

export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const session = {
  user(): User | null {
    const saved = localStorage.getItem(USER_KEY)
    return saved ? JSON.parse(saved) : null
  },
  save(token: string, user: User) {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY)
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'NETWORK', 'Could not reach the server')
  }

  if (response.status === 204) return null as T
  const data = await response.json().catch(() => null)
  if (response.ok) return data

  if (response.status === 401 && token) {
    session.clear()
    window.location.assign('/login')
  }
  throw new ApiError(response.status, data?.error?.code ?? 'UNKNOWN', data?.error?.message ?? 'Something went wrong')
}

export const api = {
  register: (input: { fullName: string; email: string; password: string; role: Role }) =>
    call('POST', '/auth/register', input),
  login: (email: string, password: string) =>
    call<{ token: string; user: User }>('POST', '/auth/login', { email, password }),
  logout: () => call('POST', '/auth/logout'),

  areas: () => call<Area[]>('GET', '/areas'),
  slots: (areaId: string, status: string) =>
    call<Slot[]>('GET', `/slots?${new URLSearchParams({ areaId, status })}`),
  mySlot: () => call<Slot | null>('GET', '/slots/mine'),
  occupy: (id: number) => call<Slot>('POST', `/slots/${id}/occupy`),
  release: (id: number) => call<Slot>('POST', `/slots/${id}/release`),

  dashboard: () => call<Dashboard>('GET', '/admin/dashboard'),
  addSlot: (input: SlotInput) => call<Slot>('POST', '/admin/slots', input),
  updateSlot: (id: number, input: SlotInput) => call<Slot>('PUT', `/admin/slots/${id}`, input),
  removeSlot: (id: number) => call('DELETE', `/admin/slots/${id}?confirm=true`),
  setStatus: (id: number, status: SlotStatus) => call<Slot>('PATCH', `/admin/slots/${id}/status`, { status }),
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong'
}
