import { DONE } from '../utils/goalStatus'
import './GoalList.css'

export default function GoalList({ title, goals, onToggle, onRemove, toggleLabel }) {
  if (goals.length === 0) return null
  return (
    <>
      <h2>{title}</h2>
      <ul className="goal-list">
        {goals.map((goal) => (
          <li key={goal.id} className="card goal-item">
            <span className={goal.status === DONE ? 'goal-done' : ''}>{goal.description}</span>
            <span className="goal-actions">
              <button className="link-btn" onClick={() => onToggle(goal)}>{toggleLabel}</button>
              <button className="link-btn" onClick={() => onRemove(goal)}>Verwijderen</button>
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
