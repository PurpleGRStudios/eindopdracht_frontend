import './ChartCard.css'

export default function ChartCard({ title, children }) {
  return (
    <section className="card chart-card">
      <h2>{title}</h2>
      <div className="chart-box">{children}</div>
    </section>
  )
}
