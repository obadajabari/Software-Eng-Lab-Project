// The registration page.
import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, messageOf } from '../api'
import { Notice } from '../components/Notice'
import type { Role } from '../types'

export function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'STUDENT' as Role })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.register(form)
      navigate('/login', { state: { registered: true } })
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">Create your account</h1>
      <form className="card space-y-4" onSubmit={submit}>
        <Notice kind="error" text={error} />
        <label className="block text-sm font-medium">
          Full name
          <input className="field mt-1" autoComplete="name" required maxLength={100} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </label>
        <label className="block text-sm font-medium">
          I am
          <select className="field mt-1" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
            <option value="STUDENT">A student</option>
            <option value="STAFF">University staff</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          University email
          <input className="field mt-1" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="block text-sm font-medium">
          Password (at least 8 characters)
          <input className="field mt-1" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      </form>
      <p className="mt-4 text-sm">
        Already registered? <Link className="font-medium text-blue-700 underline" to="/login">Log in</Link>
      </p>
    </main>
  )
}
