import { useEffect, useState } from 'react'
import GoalList from '../components/GoalList'
import { useAuth } from '../context/AuthContext'
import { createItem, deleteItem, getItems, updateItem } from '../services/noviApi'
import { DONE, OPEN } from '../utils/goalStatus'

export default function Goals() {
  const { user } = useAuth()
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    getItems('goals', `?userId=${user.id}`)
      .then(setGoals)
      .catch(() => setError('Doelen laden is mislukt.'))
      .finally(() => setLoading(false))
  }, [user.id])

  // Voert een wijziging uit en laadt daarna de actuele doelen opnieuw.
  async function run(action) {
    setError('')
    try {
      await action()
      setGoals(await getItems('goals', `?userId=${user.id}`))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await run(() => createItem('goals', { userId: user.id, description: description.trim(), status: OPEN }))
    setDescription('')
  }

  const toggle = (goal) =>
    run(() => updateItem('goals', goal.id, { status: goal.status === DONE ? OPEN : DONE }))

  const remove = (goal) => run(() => deleteItem('goals', goal.id))

  const open = goals.filter((g) => g.status !== DONE)
  const done = goals.filter((g) => g.status === DONE)

  return (
    <section>
      <h1>Doelen</h1>

      <form className="card form-row" onSubmit={handleSubmit}>
        <label className="grow">
          Nieuw doel
          <input
            value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Bijv. 100 kg bankdrukken" minLength={2} maxLength={200} required
          />
        </label>
        <button className="btn" type="submit">Doel toevoegen</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="muted">Laden...</p>}
      {!loading && goals.length === 0 && <p className="muted">Je hebt nog geen doelen. Stel hierboven je eerste doel!</p>}

      <GoalList title={`Open (${open.length})`} goals={open} onToggle={toggle} onRemove={remove} toggleLabel="Markeer als behaald" />
      <GoalList title={`Behaald (${done.length})`} goals={done} onToggle={toggle} onRemove={remove} toggleLabel="Weer openen" />
    </section>
  )
}
