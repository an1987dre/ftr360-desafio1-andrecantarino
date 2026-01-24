import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="nf-wrap">
      <div className="nf-card">
        <div className="nf-404">404</div>
        <h2 className="nf-title">Link não encontrado</h2>
        <p className="nf-text">
          O link que você está tentando acessar não existe, foi removido ou é
          uma URL inválida. Saiba mais em{' '}
          <a className="nf-link" href="/" onClick={(e) => { e.preventDefault() }}>
            brev.ly
          </a>
          .
        </p>
        <div style={{ marginTop: 16 }}>
          <Link className="button-ghost" to="/">Voltar para a página inicial</Link>
        </div>
      </div>
    </div>
  )
}

