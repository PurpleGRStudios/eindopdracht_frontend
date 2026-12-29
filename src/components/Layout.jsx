import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Layout.css'

const publicLinks = [{ to: '/', label: 'Home' }]

const privateLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/workouts', label: 'Workouts' },
  { to: '/exercises', label: 'Oefeningen' },
  { to: '/goals', label: 'Doelen' },
]

export default function Layout() {
  const { user, isLoggedIn, logout } = useAuth()
  const navigate = useNavigate()
  const links = isLoggedIn ? [...publicLinks, ...privateLinks] : publicLinks

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <>
      <header className="navbar">
        <NavLink to="/" className="brand">FitTrack</NavLink>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-auth">
          {isLoggedIn ? (
            <>
              <span className="muted">{user?.username || user?.name || user?.email}</span>
              <button className="btn" onClick={handleLogout}>Uitloggen</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Inloggen</NavLink>
              <NavLink to="/register" className="btn">Registreren</NavLink>
            </>
          )}
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">FitTrack · Eindopdracht Frontend</footer>
    </>
  )
}
