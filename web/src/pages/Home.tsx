import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, Link as LinkType } from '../api/client'
import { useMemo, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Snackbar from '../components/Snackbar'

const schema = z.object({
  originalUrl: z.string().url('Informe uma URL válida'),
  shortCode: z.string().min(3).max(40).regex(/^[a-zA-Z0-9_-]+$/, 'Apenas letras, números, - e _')
})
type FormValues = z.infer<typeof schema>

type Paginated<T> = { data: T[]; page: number; limit: number }

function generateShortCode(length = 10) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let out = ''
  for (let i = 0; i < length; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return out
}

export default function Home() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const initialShortCode = useMemo(() => generateShortCode(), [])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [codeToDelete, setCodeToDelete] = useState<string | null>(null)
  const [snack, setSnack] = useState<{ message: string; type?: 'success' | 'error' } | null>(null)
  function showSnack(message: string, type: 'success' | 'error' = 'success') {
    setSnack({ message, type })
    window.setTimeout(() => setSnack(null), 5000)
  }

  const { register, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { originalUrl: '', shortCode: initialShortCode }
  })

  const listQuery = useQuery({
    queryKey: ['links', page],
    queryFn: () => api<Paginated<LinkType>>(`/links?page=${page}&limit=20`)
  })

  const createMutation = useMutation({
    mutationFn: (data: FormValues) => api<LinkType>('/links', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      reset({ originalUrl: '', shortCode: generateShortCode() })
      qc.invalidateQueries({ queryKey: ['links'] })
      showSnack('Link criado com sucesso!')
    },
    onError: (err: unknown) => {
      showSnack((err as Error)?.message ?? 'Erro ao criar link', 'error')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (shortCode: string) => api<void>(`/links/${shortCode}`, { method: 'DELETE' }),
    onSuccess: () => {
      setConfirmOpen(false)
      setCodeToDelete(null)
      qc.invalidateQueries({ queryKey: ['links'] })
      showSnack('Link removido com sucesso!')
    },
    onError: (err: unknown) => {
      showSnack((err as Error)?.message ?? 'Erro ao remover link', 'error')
    }
  })

  const exportCsv = async () => {
    try {
      const res = await api<{ url: string }>('/export/csv')
      window.open(res.url, '_blank')
      showSnack('CSV gerado com sucesso!')
    } catch (err) {
      showSnack((err as Error)?.message ?? 'Erro ao gerar CSV', 'error')
    }
  }

  return (
    <div className="page">
      <div className="grid">
      <section className="card">
        <h2 className="card-title">Novo link</h2>
        <form className="form" onSubmit={handleSubmit((data) => createMutation.mutate(data))}>
          <div>
            <label className="label">LINK ORIGINAL</label>
            <input className="input" placeholder="www.exemplo.com.br" {...register('originalUrl')} />
            {formState.errors.originalUrl && <small style={{ color: 'crimson' }}>{formState.errors.originalUrl.message}</small>}
          </div>

          <div>
            <label className="label">LINK ENCURTADO</label>
            <div className="input-with-prefix">
              <span className="prefix">brev.ly/</span>
              <input className="input input-prefixed" placeholder="" {...register('shortCode')} />
            </div>
            {formState.errors.shortCode && <small style={{ color: 'crimson' }}>{formState.errors.shortCode.message}</small>}
          </div>

          <button className="button" type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Salvando...' : 'Salvar link'}
          </button>
          {createMutation.isError && <small style={{ color: 'crimson' }}>{(createMutation.error as Error)?.message}</small>}
        </form>
      </section>

      <section className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ margin: 0 }}>Meus links</h2>
          <button className="button-ghost" type="button" onClick={exportCsv}>Baixar CSV</button>
        </div>

        {listQuery.isLoading ? (
          <div className="empty"><div className="empty-inner">Carregando...</div></div>
        ) : listQuery.isError ? (
          <div className="empty"><div className="empty-inner" style={{ color: 'crimson' }}>{(listQuery.error as Error).message}</div></div>
        ) : listQuery.data?.data?.length ? (
          <div className="link-list">
            {listQuery.data.data.map((l) => (
              <div key={l.id} className="link-row">
                <div className="link-left">
                  <a
                    className="link-title"
                    href={`${import.meta.env.VITE_FRONTEND_URL || window.location.origin}/${l.shortCode}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    brev.ly/{l.shortCode}
                  </a>
                  <div className="link-subtitle">{l.originalUrl}</div>
                </div>
                <div className="link-right">
                  <span>{l.accessCount} acessos</span>
                  <button
                    title="Copiar link"
                    className="btn-icon"
                    onClick={() => navigator.clipboard.writeText(`${import.meta.env.VITE_FRONTEND_URL || window.location.origin}/${l.shortCode}`)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M8 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                  <button
                    title="Remover"
                    className="btn-icon"
                    onClick={() => {
                      setCodeToDelete(l.shortCode)
                      setConfirmOpen(true)
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
              <button className="button-ghost" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Anterior
              </button>
              <span style={{ color: 'var(--muted)', fontSize: 14 }}>Página {page}</span>
              <button className="button-ghost" disabled={(listQuery.data?.data?.length || 0) < 20} onClick={() => setPage((p) => p + 1)}>
                Próxima
              </button>
            </div>
          </div>
        ) : (
          <div className="empty">
            <div className="empty-inner">
              <div className="empty-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M10.59 13.41a1.996 1.996 0 0 0 2.82 0l3.18-3.18a2 2 0 1 0-2.83-2.83l-.88.88" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M13.41 10.59a1.996 1.996 0 0 0-2.82 0l-3.18 3.18a2 2 0 1 0 2.83 2.83l.88-.88" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>AINDA NÃO EXISTEM LINKS CADASTRADOS</div>
            </div>
          </div>
        )}
      </section>
      <ConfirmDialog
        open={confirmOpen}
        title="Remover link?"
        confirming={deleteMutation.isPending}
        onClose={() => {
          if (deleteMutation.isPending) return
          setConfirmOpen(false)
          setCodeToDelete(null)
        }}
        onConfirm={() => {
          if (!codeToDelete) return
          deleteMutation.mutate(codeToDelete)
        }}
        confirmLabel="Remover"
        cancelLabel="Cancelar"
      >
        Esta ação não pode ser desfeita. Deseja continuar?
      </ConfirmDialog>
      <Snackbar
        open={!!snack}
        message={snack?.message || ''}
        type={snack?.type || 'success'}
        onClose={() => setSnack(null)}
      />
      </div>
    </div>
  )
}

