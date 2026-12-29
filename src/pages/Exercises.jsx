import { useEffect, useState } from 'react'
import ExerciseMedia from '../components/ExerciseMedia'
import {
  browseExercises, getCategories, getExercisesByIds, getVideoExerciseIds, searchExercises,
} from '../services/wgerApi'
import './Exercises.css'

const PAGE_SIZE = 24

export default function Exercises() {
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('')
  const [term, setTerm] = useState('')
  const [videoOnly, setVideoOnly] = useState(false)
  const [exercises, setExercises] = useState([])
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null)

  const searching = term.trim().length >= 2

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})
  }, [])

  // Zoeken (met korte vertraging), alleen video's, of bladeren op categorie
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        let list
        let more = false
        if (searching) {
          list = await searchExercises(term)
          const name = categories.find((c) => String(c.id) === String(category))?.name
          if (category) list = list.filter((e) => e.category === name)
          if (videoOnly) list = list.filter((e) => e.videos.length > 0)
        } else if (videoOnly) {
          const ids = await getVideoExerciseIds()
          list = await getExercisesByIds(ids.slice(0, PAGE_SIZE))
          more = ids.length > PAGE_SIZE
        } else {
          const page = await browseExercises({ category, limit: PAGE_SIZE })
          list = page.exercises
          more = page.hasMore
        }
        if (cancelled) return
        setExercises(list)
        setHasMore(more)
      } catch {
        if (!cancelled) setError('Oefeningen laden is mislukt. Probeer het later opnieuw.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 400)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [term, category, searching, videoOnly, categories])

  async function loadMore() {
    setLoading(true)
    try {
      if (videoOnly) {
        const ids = await getVideoExerciseIds()
        const next = await getExercisesByIds(ids.slice(exercises.length, exercises.length + PAGE_SIZE))
        setExercises((current) => [...current, ...next])
        setHasMore(ids.length > exercises.length + next.length)
      } else {
        const page = await browseExercises({ category, limit: PAGE_SIZE, offset: exercises.length })
        setExercises((current) => [...current, ...page.exercises])
        setHasMore(page.hasMore)
      }
    } catch {
      setError('Meer oefeningen laden is mislukt.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1>Oefeningenbibliotheek</h1>

      <div className="filters">
        <input
          type="search"
          placeholder="Zoek een oefening, bijv. squat"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          aria-label="Zoek oefeningen"
        />
        <select
          value={category} onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter op spiergroep" disabled={videoOnly && !searching}
        >
          <option value="">Alle spiergroepen</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={videoOnly} onChange={(e) => setVideoOnly(e.target.checked)} />
          Alleen met video
        </label>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {!loading && !error && exercises.length === 0 && (
        <p className="muted">Geen oefeningen gevonden.</p>
      )}

      <ul className="exercise-grid">
        {exercises.map((exercise) => {
          const open = openId === exercise.id
          return (
            <li key={exercise.id} className="exercise-card">
              {exercise.images[0] && (
                <img className="card-thumb" src={exercise.images[0].small} alt={`Referentie: ${exercise.name}`} loading="lazy" />
              )}
              <h3>{exercise.name}</h3>
              <div className="tags">
                {exercise.videos.length > 0 && <span className="tag">▶ Video</span>}
                {exercise.category && <span className="tag">{exercise.category}</span>}
                {exercise.muscles.map((m) => <span key={m} className="tag tag-muted">{m}</span>)}
              </div>
              {open && (
                <div className="exercise-detail">
                  <ExerciseMedia exercise={exercise} />
                  <p>{exercise.description || 'Geen beschrijving beschikbaar.'}</p>
                  {exercise.equipment.length > 0 && (
                    <p className="muted">Materiaal: {exercise.equipment.join(', ')}</p>
                  )}
                </div>
              )}
              <button className="link-btn" onClick={() => setOpenId(open ? null : exercise.id)}>
                {open ? 'Minder tonen' : 'Meer info'}
              </button>
            </li>
          )
        })}
      </ul>

      {loading && <p className="muted">Laden...</p>}

      {hasMore && !loading && (
        <button className="btn" onClick={loadMore}>Meer laden</button>
      )}
    </section>
  )
}
