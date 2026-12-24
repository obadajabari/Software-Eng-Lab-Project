// Sends users away from pages that are not for their role.
import { Navigate, Outlet } from 'react-router-dom'
import { session } from '../api'
import { homeOf } from '../homeOf'
import type { Role } from '../types'

export function RequireRole({ roles }: { roles: Role[] }) {
  const user = session.user()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={homeOf(user.role)} replace />
  return <Outlet />
}
