import { Outlet, Link } from 'react-router-dom'

export default function App() {
  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: 24 }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <h1 style={{ margin: 0 }}>Brev.ly</h1>
        </Link>
      </header>
      <Outlet />
    </div>
  )
}

