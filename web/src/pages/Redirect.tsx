import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export default function Redirect() {
  const { shortCode } = useParams()
  const navigate = useNavigate()
  const [target, setTarget] = useState<string | null>(null)

  useEffect(() => {
    if (!shortCode) return
    ;(async () => {
      try {
        const res = await api<{ originalUrl: string }>(`/links/${shortCode}/original`)
        setTarget(res.originalUrl)
        // pequeno atraso para o usuário ler a mensagem de redirect
        setTimeout(() => {
          window.location.replace(res.originalUrl)
        }, 400)
      } catch {
        navigate('/404', { replace: true })
      }
    })()
  }, [shortCode, navigate])

  return (
    <div className="redirect-wrap">
      <div className="redirect-card">
        <div className="redirect-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M10.59 13.41a1.996 1.996 0 0 0 2.82 0l3.18-3.18a2 2 0 1 0-2.83-2.83l-.88.88" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M13.41 10.59a1.996 1.996 0 0 0-2.82 0l-3.18 3.18a2 2 0 1 0 2.83 2.83l.88-.88" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2 className="redirect-title">Redirecionando...</h2>
        <p className="redirect-text">O link será aberto automaticamente em alguns instantes.</p>
        {target && (
          <p className="redirect-text" style={{ marginTop: 6 }}>
            Não foi redirecionado?{' '}
            <a className="redirect-link" href={target}>
              Acesse aqui
            </a>
          </p>
        )}
      </div>
    </div>
  )
}

