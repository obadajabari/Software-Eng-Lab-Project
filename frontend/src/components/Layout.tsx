// The top bar that all pages share after login.
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api, session } from '../api'

const linkStyle = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-blue-50 text-blue-800' : 'text-slate-600 hover:bg-slate-100'}`

export function Layout() {
  const navigate = useNavigate()
  const user = session.user()

  async function logout() {
    await api.logout().catch(() => {})
    session.clear()
    navigate('/login')
  }

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <span className="mr-auto text-lg font-bold">University Parking</span>
          {user?.role === 'ADMIN' && (
            <nav className="flex gap-1">
              <NavLink to="/admin/dashboard" className={linkStyle}>Dashboard</NavLink>
              <NavLink to="/admin/slots" className={linkStyle}>Manage slots</NavLink>
            </nav>
          )}
          <span className="px-2 text-sm text-slate-600">{user?.fullName}</span>
          <button className="btn-plain" onClick={logout}>Log out</button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        <Outlet />
      </main>
    </>
  )
}
