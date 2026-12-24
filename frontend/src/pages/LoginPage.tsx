// The login page.
import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, messageOf, session } from '../api'
import { Notice } from '../components/Notice'
import { homeOf } from '../homeOf'

export function LoginPage() {
  const navigate = useNavigate()
  const justRegistered = useLocation().state?.registered === true
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { token, user } = await api.login(email, password)
      session.save(token, user)
      navigate(homeOf(user.role))
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">University Parking</h1>
      <form className="card space-y-4" onSubmit={submit}>
        {justRegistered && !error && <Notice kind="success" text="Account created. You can log in now." />}
        <Notice kind="error" text={error} />
        <label className="block text-sm font-medium">
          University email
          <input className="field mt-1" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input className="field mt-1" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-4 text-sm">
        No account yet? <Link className="font-medium text-blue-700 underline" to="/register">Register</Link>
      </p>
    </main>
  )
}
