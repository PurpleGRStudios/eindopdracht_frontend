import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Home.css'

const features = [
  { title: 'Log je workouts', text: 'Voeg oefeningen, sets, herhalingen en gewicht toe.' },
  { title: 'Zie je voortgang', text: 'Grafieken en statistieken laten zien hoe je vooruitgaat.' },
  { title: 'Oefeningenbibliotheek', text: 'Zoek uit honderden oefeningen en filter op spiergroep.' },
  { title: 'Stel doelen', text: 'Houd bij welke doelen je nog wilt halen en welke al gelukt zijn.' },
]

export default function Home() {
  const { isLoggedIn } = useAuth()

  return (
    <>
      <section className="hero">
        <h1>Houd je trainingen bij. Zie je vooruitgang.</h1>
        <p>
          Log je workouts, bekijk je voortgang in grafieken en zoek
          oefeningen in de bibliotheek.
        </p>
        {isLoggedIn ? (
          <Link to="/workouts" className="btn">Naar mijn workouts</Link>
        ) : (
          <Link to="/register" className="btn">Begin gratis</Link>
        )}
      </section>

      <section className="features">
        {features.map((feature) => (
          <div key={feature.title} className="card">
            <h3>{feature.title}</h3>
            <p className="muted">{feature.text}</p>
          </div>
        ))}
      </section>
    </>
  )
}
