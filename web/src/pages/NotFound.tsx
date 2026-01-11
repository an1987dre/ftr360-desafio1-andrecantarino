import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <h2>Página não encontrada</h2>
      <Link to="/">Voltar para a página inicial</Link>
    </div>
  )
}

