import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { getItems } from '../services/noviApi'
import { buildWeekly, distinctExercises, progression, setsPerMuscle } from '../utils/stats'

const CHUNK = 40

// Lange id-lijsten in stukken, zodat de URL niet te lang wordt.
async function getByIds(collection, field, ids) {
  const chunks = []
  for (let i = 0; i < ids.length; i += CHUNK) chunks.push(ids.slice(i, i + CHUNK))
  const results = await Promise.all(
    chunks.map((chunk) => getItems(collection, `?${field}=${chunk.join(',')}`)),
  )
  return results.flat()
}

async function loadAll(userId) {
  const workouts = await getItems('workouts', `?userId=${userId}`)
  if (workouts.length === 0) return { workouts, exercises: [], sets: [] }
  const exercises = await getByIds('workout_exercises', 'workoutId', workouts.map((w) => w.id))
  const sets = exercises.length
    ? await getByIds('sets', 'workoutExerciseId', exercises.map((e) => e.id))
    : []
  return { workouts, exercises, sets }
}

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 6,
  fontSize: 13,
}

function ChartCard({ title, children }) {
  return (
    <section className="card chart-card">
      <h2>{title}</h2>
      <div className="chart-box">{children}</div>
    </section>
  )
}

function Axes({ yUnit }) {
  return (
    <>
      <CartesianGrid vertical={false} stroke="var(--grid)" />
      <XAxis dataKey="x" stroke="var(--axis)" tick={{ fill: 'var(--muted-ink)', fontSize: 12 }} tickLine={false} />
      <YAxis
        stroke="var(--axis)" tick={{ fill: 'var(--muted-ink)', fontSize: 12 }} tickLine={false}
        axisLine={false} allowDecimals={false} unit={yUnit} width={yUnit ? 56 : 36}
      />
    </>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    loadAll(user.id)
      .then(setData)
      .catch(() => setError('Je gegevens laden is mislukt. Probeer het later opnieuw.'))
  }, [user.id])

  const stats = useMemo(() => {
    if (!data) return null
    const { workouts, exercises, sets } = data
    const weekly = buildWeekly(workouts, exercises, sets).map((w) => ({ ...w, x: w.week }))
    const options = distinctExercises(exercises)
    return {
      weekly,
      muscles: setsPerMuscle(exercises, sets).map((m) => ({ ...m, x: m.group })),
      options,
      totalVolume: Math.round(sets.reduce((sum, s) => sum + s.reps * s.weight, 0)),
      thisWeek: weekly[weekly.length - 1].workouts,
    }
  }, [data])

  if (error) return <p className="error" role="alert">{error}</p>
  if (!data) return <p className="muted">Laden...</p>

  if (data.workouts.length === 0) {
    return (
      <section>
        <h1>Dashboard</h1>
        <p className="muted">
          Nog geen gegevens. <Link to="/workouts">Log je eerste workout</Link> en je voortgang verschijnt hier.
        </p>
      </section>
    )
  }

  const exerciseId = selected ?? stats.options[0]?.id
  const trend = exerciseId
    ? progression(data.workouts, data.exercises, data.sets, exerciseId).map((p) => ({ ...p, x: p.date }))
    : []

  const tiles = [
    { label: 'Workouts totaal', value: data.workouts.length },
    { label: 'Workouts deze week', value: stats.thisWeek },
    { label: 'Sets totaal', value: data.sets.length },
    { label: 'Totaal volume', value: `${stats.totalVolume.toLocaleString('nl-NL')} kg` },
  ]

  return (
    <section>
      <h1>Dashboard</h1>

      <div className="tiles">
        {tiles.map((tile) => (
          <div key={tile.label} className="card tile">
            <span className="muted">{tile.label}</span>
            <strong>{tile.value}</strong>
          </div>
        ))}
      </div>

      <div className="charts">
        <ChartCard title="Workouts per week (laatste 8 weken)">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.weekly}>
              <Axes />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--grid)', opacity: 0.5 }} formatter={(v) => [v, 'Workouts']} labelFormatter={(l) => `Week van ${l}`} />
              <Bar dataKey="workouts" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Trainingsvolume per week (kg)">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats.weekly}>
              <Axes yUnit=" kg" />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} kg`, 'Volume']} labelFormatter={(l) => `Week van ${l}`} />
              <Line
                type="monotone" dataKey="volume" stroke="var(--series-1)" strokeWidth={2}
                dot={{ r: 4, fill: 'var(--series-1)', stroke: 'var(--surface)', strokeWidth: 2 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Gewichtsprogressie per oefening">
          {stats.options.length === 0 ? (
            <p className="muted">Voeg oefeningen met sets toe aan een workout.</p>
          ) : (
            <>
              <select value={exerciseId} onChange={(e) => setSelected(Number(e.target.value))} aria-label="Kies een oefening">
                {stats.options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trend}>
                  <Axes yUnit=" kg" />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} kg`, 'Zwaarste set']} />
                  <Line
                    type="monotone" dataKey="weight" stroke="var(--series-1)" strokeWidth={2}
                    dot={{ r: 4, fill: 'var(--series-1)', stroke: 'var(--surface)', strokeWidth: 2 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </>
          )}
        </ChartCard>

        <ChartCard title="Sets per spiergroep">
          {stats.muscles.length === 0 ? (
            <p className="muted">Nog geen sets gelogd.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.muscles}>
                <Axes />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--grid)', opacity: 0.5 }} formatter={(v) => [v, 'Sets']} />
                <Bar dataKey="sets" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </section>
  )
}
