import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export default function Redirect() {
  const { shortCode } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    if (!shortCode) return
    ;(async () => {
      try {
        const res = await api<{ originalUrl: string }>(`/links/${shortCode}/original`)
        window.location.replace(res.originalUrl)
      } catch {
        navigate('/404', { replace: true })
      }
    })()
  }, [shortCode, navigate])

  return <p>Redirecionando...</p>
}

