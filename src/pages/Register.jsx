import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './AuthForm.css'

export default function Register() {
  const { register, isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isLoggedIn) return <Navigate to="/dashboard" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password.length < 6) return setError('Wachtwoord moet minimaal 6 tekens bevatten.')
    if (form.password !== form.confirm) return setError('Wachtwoorden komen niet overeen.')

    setSubmitting(true)
    try {
      await register({ username: form.username, email: form.email, password: form.password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.status === 409 ? 'Dit e-mailadres of deze naam is al in gebruik.' : err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-card">
      <h1>Account aanmaken</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Naam
          <input name="username" value={form.username} onChange={handleChange} required autoComplete="username" />
        </label>
        <label>
          E-mailadres
          <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
        </label>
        <label>
          Wachtwoord
          <input type="password" name="password" value={form.password} onChange={handleChange} required autoComplete="new-password" />
        </label>
        <label>
          Herhaal wachtwoord
          <input type="password" name="confirm" value={form.confirm} onChange={handleChange} required autoComplete="new-password" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Bezig...' : 'Registreren'}
        </button>
      </form>
      <p className="muted">Al een account? <Link to="/login">Log in</Link></p>
    </section>
  )
}
