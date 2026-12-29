import { useState } from 'react'
import './SetForm.css'

export default function SetForm({ onAdd }) {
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
