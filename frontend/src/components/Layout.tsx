// The top bar that all pages share after login.
import { Outlet, useNavigate } from 'react-router-dom'
import { api, session } from '../api'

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
