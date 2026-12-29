const DAY = 86400000

// Datums zijn 'YYYY-MM-DD'; we rekenen in UTC zodat tijdzones de weekindeling niet verschuiven.
const toUtc = (iso) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

// Maandag van de week waarin de datum valt.
const weekStart = (iso) => {
  const t = toUtc(iso)
  return t - ((new Date(t).getUTCDay() + 6) % 7) * DAY
}

const shortDate = (t) =>
  new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export function buildWeekly(workouts, exercises, sets, weeks = 8) {
  const current = weekStart(new Date().toISOString())
  const buckets = []
  for (let i = weeks - 1; i >= 0; i--) {
    const start = current - i * 7 * DAY
    buckets.push({ start, week: shortDate(start), workouts: 0, volume: 0 })
  }
  const byStart = new Map(buckets.map((b) => [b.start, b]))

  const bucketOfWorkout = new Map()
  workouts.forEach((w) => {
    const bucket = byStart.get(weekStart(w.date))
    if (bucket) {
      bucket.workouts += 1
      bucketOfWorkout.set(w.id, bucket)
    }
  })

  const workoutOfExercise = new Map(exercises.map((e) => [e.id, e.workoutId]))
  sets.forEach((s) => {
    const bucket = bucketOfWorkout.get(workoutOfExercise.get(s.workoutExerciseId))
    if (bucket) bucket.volume += s.reps * s.weight
  })

  return buckets.map((b) => ({ ...b, volume: Math.round(b.volume) }))
}

export function setsPerMuscle(exercises, sets) {
  const groupOfExercise = new Map(exercises.map((e) => [e.id, e.muscleGroup || 'Overig']))
  const counts = {}
  sets.forEach((s) => {
    const group = groupOfExercise.get(s.workoutExerciseId)
    if (group) counts[group] = (counts[group] || 0) + 1
  })
  return Object.entries(counts)
    .map(([group, count]) => ({ group, sets: count }))
    .sort((a, b) => b.sets - a.sets)
}

// Zwaarste gewicht per trainingsdag voor één oefening (wger-id).
export function progression(workouts, exercises, sets, exerciseId) {
  const dateOfWorkout = new Map(workouts.map((w) => [w.id, w.date.slice(0, 10)]))
  const dateOfExercise = new Map(
    exercises
      .filter((e) => e.exerciseId === exerciseId)
      .map((e) => [e.id, dateOfWorkout.get(e.workoutId)]),
  )
  const maxPerDate = {}
  sets.forEach((s) => {
    const date = dateOfExercise.get(s.workoutExerciseId)
    if (date) maxPerDate[date] = Math.max(maxPerDate[date] || 0, s.weight)
  })
  return Object.entries(maxPerDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, weight]) => ({ date: shortDate(toUtc(date)), weight }))
}

export function distinctExercises(exercises) {
  const seen = new Map()
  exercises.forEach((e) => seen.set(e.exerciseId, e.exerciseName))
  return [...seen].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
}
