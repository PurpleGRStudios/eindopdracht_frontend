import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createItem, getItems } from '../services/noviApi'
import './Workouts.css'

const TYPES = ['Push', 'Pull', 'Legs', 'Upper body', 'Lower body', 'Full body', 'Cardio', 'Overig']

const today = () => new Date().toISOString().slice(0, 10)

export default function Workouts() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ date: today(), type: TYPES[0], notes: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getItems('workouts', `?userId=${user.id}&sort=-date`)
      .then(setWorkouts)
      .catch(() => setError('Workouts laden is mislukt.'))
      .finally(() => setLoading(false))
  }, [user.id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const created = await createItem('workouts', {
        userId: user.id,
        date: form.date,
        type: form.type,
        ...(form.notes.trim() && { notes: form.notes.trim() }),
      })
      navigate(`/workouts/${created.id}`)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <section>
      <h1>Workouts</h1>

      <form className="card form-row" onSubmit={handleSubmit}>
        <label>
          Datum
          <input type="date" name="date" value={form.date} onChange={handleChange} required />
        </label>
        <label>
          Type training
          <select name="type" value={form.type} onChange={handleChange}>
            {TYPES.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label className="grow">
          Notities (optioneel)
          <input name="notes" value={form.notes} onChange={handleChange} maxLength={500} />
        </label>
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Bezig...' : 'Workout starten'}
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="muted">Laden...</p>}
      {!loading && !error && workouts.length === 0 && (
        <p className="muted">Je hebt nog geen workouts. Start hierboven je eerste!</p>
      )}

      <ul className="workout-list">
        {workouts.map((workout) => (
          <li key={workout.id}>
            <Link to={`/workouts/${workout.id}`} className="card workout-item">
              <strong>{workout.type}</strong>
              <span className="muted">{workout.date}</span>
              {workout.notes && <span className="muted">{workout.notes}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
