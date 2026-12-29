import { useEffect, useState } from 'react'
import { searchExercises } from '../services/wgerApi'
import './ExercisePicker.css'

export default function ExercisePicker({ onSelect }) {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const ready = term.trim().length >= 2

  useEffect(() => {
    if (!ready) return
    let cancelled = false
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const found = await searchExercises(term)
        if (!cancelled) setResults(found)
      } catch {
        if (!cancelled) setError('Zoeken is mislukt. Probeer het opnieuw.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 400)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [term, ready])

  return (
    <div className="picker">
      <input
        type="search"
        placeholder="Zoek een oefening om toe te voegen, bijv. bench"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        aria-label="Zoek oefening"
      />
      {error && <p className="error" role="alert">{error}</p>}
      {ready && loading && <p className="muted">Zoeken...</p>}
      {ready && !loading && !error && results.length === 0 && (
        <p className="muted">Geen oefeningen gevonden.</p>
      )}
      {ready && results.length > 0 && (
        <ul className="picker-results">
          {results.map((exercise) => (
            <li key={exercise.id}>
              <span>
                {exercise.name} <span className="muted">{exercise.category}</span>
              </span>
              <button
                className="link-btn"
                onClick={() => {
                  onSelect(exercise)
                  setTerm('')
                  setResults([])
                }}
              >
                Toevoegen
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
