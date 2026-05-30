import { createBrowserRouter, Link, NavLink, Navigate, Outlet, RouterProvider } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import KanbanBoard from './pages/KanbanBoard'

function ProtectedRoute() {
  const isLoggedIn = localStorage.getItem('guest') === 'true'
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Navigate to={localStorage.getItem('guest') === 'true' ? '/app' : '/login'} replace />
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/app', element: <KanbanBoard /> },
        ],
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
])

function Layout() {
  const handleLogout = () => {
    localStorage.removeItem('guest')
  }

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <nav className="navbar bg-white border-bottom px-4">
        <Link to="/" className="navbar-brand fw-semibold d-flex align-items-center gap-2">
          <i className="bi bi-kanban-fill fs-5"></i>
          Kanban
        </Link>
        <div className="d-flex gap-2">
          <NavLink to="/app" className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-dark' : 'btn-outline-secondary'}`}>
            <i className="bi bi-grid-fill me-1"></i>
            Application
          </NavLink>
          <Link to="/login" className="btn btn-sm btn-outline-secondary" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-1"></i>
            Logout
          </Link>
        </div>
      </nav>

      <main className="flex-grow-1">
        <Outlet />
      </main>
    </div>
  )
}

function App() {
  return <RouterProvider router={router} />
}

export default App