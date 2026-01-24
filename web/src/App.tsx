import { Outlet, Link } from 'react-router-dom'

export default function App() {
  return (
    <div className="container">
      <header className="app-header">
        <Link to="/" className="brand">
          <span className="brand-logo">b</span>
          <span className="brand-title">brev.ly</span>
        </Link>
      </header>
      <Outlet />
    </div>
  )
}

