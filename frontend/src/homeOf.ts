// Chooses the first page for each role.
import type { Role } from './types'

export function homeOf(role: Role) {
  return role === 'ADMIN' ? '/admin/dashboard' : '/slots'
}
