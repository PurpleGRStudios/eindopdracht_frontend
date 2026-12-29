import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section>
      <h1>Pagina niet gevonden</h1>
      <Link to="/">Terug naar home</Link>
    </section>
  )
}
