import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ExercisePicker from '../components/ExercisePicker'
import { useAuth } from '../context/AuthContext'
import { createItem, deleteItem, getItem, getItems } from '../services/noviApi'

async function fetchAll(id, userId) {
  const workout = await getItem('workouts', id)
  if (workout.userId !== userId) throw new Error('Workout niet gevonden.')
  const exercises = await getItems('workout_exercises', `?workoutId=${id}`)
  const sets = exercises.length
    ? await getItems('sets', `?workoutExerciseId=${exercises.map((e) => e.id).join(',')}`)
    : []
  return { workout, exercises, sets }
}

export default function WorkoutDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchAll(id, user.id)
      .then((result) => !cancelled && setData(result))
      .catch((err) => !cancelled && setError(err.status === 404 ? 'Workout niet gevonden.' : err.message))
    return () => {
      cancelled = true
    }
  }, [id, user.id])

  // Voert een wijziging uit en laadt daarna de actuele gegevens opnieuw.
  async function run(action) {
    setError('')
    try {
      await action()
      setData(await fetchAll(id, user.id))
    } catch (err) {
      setError(err.message)
    }
  }

  const addExercise = (exercise) =>
    run(() =>
      createItem('workout_exercises', {
        workoutId: Number(id),
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        ...(exercise.category && { muscleGroup: exercise.category }),
      }),
    )

  const addSet = (workoutExerciseId, reps, weight) =>
    run(() => createItem('sets', { workoutExerciseId, reps, weight }))

  const removeSet = (setId) => run(() => deleteItem('sets', setId))

  const removeExercise = (workoutExercise) =>
    run(async () => {
      const own = data.sets.filter((s) => s.workoutExerciseId === workoutExercise.id)
      await Promise.all(own.map((s) => deleteItem('sets', s.id)))
      await deleteItem('workout_exercises', workoutExercise.id)
    })

  async function removeWorkout() {
    if (!window.confirm('Deze workout met alle oefeningen en sets verwijderen?')) return
    setError('')
    try {
      await Promise.all(data.sets.map((s) => deleteItem('sets', s.id)))
      await Promise.all(data.exercises.map((e) => deleteItem('workout_exercises', e.id)))
      await deleteItem('workouts', id)
      navigate('/workouts')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!data) {
    return (
      <section>
        <Link to="/workouts">← Terug naar workouts</Link>
        {error ? <p className="error" role="alert">{error}</p> : <p className="muted">Laden...</p>}
      </section>
    )
  }

  const { workout, exercises, sets } = data
  const volume = sets.reduce((sum, s) => sum + s.reps * s.weight, 0)

  return (
    <section>
      <Link to="/workouts">← Terug naar workouts</Link>
      <div className="detail-header">
        <div>
          <h1>{workout.type}</h1>
          <p className="muted">
            {workout.date} · {sets.length} sets · {volume} kg totaal volume
          </p>
          {workout.notes && <p>{workout.notes}</p>}
        </div>
        <button className="btn btn-danger" onClick={removeWorkout}>Workout verwijderen</button>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      <h2>Oefening toevoegen</h2>
      <ExercisePicker onSelect={addExercise} />

      {exercises.length === 0 && <p className="muted">Nog geen oefeningen in deze workout.</p>}

      {exercises.map((exercise) => {
        const exerciseSets = sets.filter((s) => s.workoutExerciseId === exercise.id)
        return (
          <article key={exercise.id} className="card exercise-block">
            <div className="detail-header">
              <h3>
                {exercise.exerciseName}{' '}
                {exercise.muscleGroup && <span className="tag">{exercise.muscleGroup}</span>}
              </h3>
              <button className="link-btn" onClick={() => removeExercise(exercise)}>Verwijderen</button>
            </div>

            {exerciseSets.length > 0 && (
              <table className="sets-table">
                <thead>
                  <tr><th>Set</th><th>Herhalingen</th><th>Gewicht (kg)</th><th /></tr>
                </thead>
                <tbody>
                  {exerciseSets.map((set, index) => (
                    <tr key={set.id}>
                      <td>{index + 1}</td>
                      <td>{set.reps}</td>
                      <td>{set.weight}</td>
                      <td><button className="link-btn" onClick={() => removeSet(set.id)}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <SetForm onAdd={(reps, weight) => addSet(exercise.id, reps, weight)} />
          </article>
        )
      })}
    </section>
  )
}

function SetForm({ onAdd }) {
  const [reps, setReps] = useState('')
  const [weight, setWeight] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    onAdd(Number(reps), Number(weight))
    setReps('')
    setWeight('')
  }

  return (
    <form className="set-form" onSubmit={handleSubmit}>
      <input
        type="number" min="1" max="1000" step="1" placeholder="Herhalingen"
        value={reps} onChange={(e) => setReps(e.target.value)} required aria-label="Herhalingen"
      />
      <input
        type="number" min="0" max="1000" step="0.5" placeholder="Gewicht (kg)"
        value={weight} onChange={(e) => setWeight(e.target.value)} required aria-label="Gewicht in kg"
      />
      <button className="btn" type="submit">Set toevoegen</button>
    </form>
  )
}
