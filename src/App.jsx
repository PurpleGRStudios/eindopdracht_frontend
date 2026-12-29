import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Exercises from './pages/Exercises'
import Goals from './pages/Goals'
import Home from './pages/Home'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Register from './pages/Register'
import WorkoutDetail from './pages/WorkoutDetail'
import Workouts from './pages/Workouts'

// De grafiekbibliotheek is groot; die laden we pas als het dashboard geopend wordt.
const Dashboard = lazy(() => import('./pages/Dashboard'))

export default function App() {
  return (
    <Suspense fallback={<p className="muted" style={{ padding: 24 }}>Laden...</p>}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/workouts" element={<Workouts />} />
            <Route path="/workouts/:id" element={<WorkoutDetail />} />
            <Route path="/exercises" element={<Exercises />} />
            <Route path="/goals" element={<Goals />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
