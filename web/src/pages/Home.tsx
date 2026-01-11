import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, Link as LinkType } from '../api/client'
import { useState } from 'react'

const schema = z.object({
  originalUrl: z.string().url('Informe uma URL válida'),
  shortCode: z.string().min(3).max(40).regex(/^[a-zA-Z0-9_-]+$/, 'Apenas letras, números, - e _')
})
type FormValues = z.infer<typeof schema>

type Paginated<T> = { data: T[]; page: number; limit: number }

export default function Home() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)

  const { register, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { originalUrl: '', shortCode: '' }
  })

  const listQuery = useQuery({
    queryKey: ['links', page],
    queryFn: () => api<Paginated<LinkType>>(`/links?page=${page}&limit=20`)
  })

  const createMutation = useMutation({
    mutationFn: (data: FormValues) => api<LinkType>('/links', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      reset()
      qc.invalidateQueries({ queryKey: ['links'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (shortCode: string) => api<void>(`/links/${shortCode}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['links'] })
  })

  const exportCsv = async () => {
    const res = await api<{ url: string }>('/export/csv')
    window.open(res.url, '_blank')
  }

  return (
    <div>
      <section style={{ marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>Cadastrar link</h2>
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} style={{ display: 'grid', gap: 8, maxWidth: 640 }}>
          <input placeholder="URL original" {...register('originalUrl')} />
          {formState.errors.originalUrl && <small style={{ color: 'crimson' }}>{formState.errors.originalUrl.message}</small>}
          <input placeholder="Encurtamento (ex: meu-link)" {...register('shortCode')} />
          {formState.errors.shortCode && <small style={{ color: 'crimson' }}>{formState.errors.shortCode.message}</small>}
          <button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Cadastrando...' : 'Cadastrar'}
          </button>
          {createMutation.isError && <small style={{ color: 'crimson' }}>{(createMutation.error as Error)?.message}</small>}
        </form>
      </section>

      <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <h2 style={{ marginTop: 0 }}>Links cadastrados</h2>
        <button onClick={exportCsv}>Exportar CSV</button>
      </section>

      {listQuery.isLoading ? (
        <p>Carregando...</p>
      ) : listQuery.isError ? (
        <p style={{ color: 'crimson' }}>{(listQuery.error as Error).message}</p>
      ) : listQuery.data?.data?.length ? (
        <div style={{ display: 'grid', gap: 8 }}>
          {listQuery.data.data.map((l) => (
            <div key={l.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, display: 'grid', gap: 4 }}>
              <div>
                <strong>{l.shortCode}</strong> — {l.originalUrl}
              </div>
              <div style={{ color: '#666', fontSize: 12 }}>
                Acessos: {l.accessCount} • Criado em {new Date(l.createdAt).toLocaleString()}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => navigator.clipboard.writeText(`${import.meta.env.VITE_FRONTEND_URL || window.location.origin}/${l.shortCode}`)}>
                  Copiar link curto
                </button>
                <button onClick={() => deleteMutation.mutate(l.shortCode)} disabled={deleteMutation.isPending}>
                  {deleteMutation.isPending ? 'Removendo...' : 'Remover'}
                </button>
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Anterior
            </button>
            <span>Página {page}</span>
            <button disabled={(listQuery.data?.data?.length || 0) < 20} onClick={() => setPage((p) => p + 1)}>
              Próxima
            </button>
          </div>
        </div>
      ) : (
        <p>Nenhum link cadastrado ainda.</p>
      )}
    </div>
  )
}

