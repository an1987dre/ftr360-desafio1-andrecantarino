export const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3333'

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${backendUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...init
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed with ${res.status}`)
  }
  if (res.status === 204) return undefined as unknown as T
  return res.json() as Promise<T>
}

export type Link = {
  id: number
  originalUrl: string
  shortCode: string
  accessCount: number
  createdAt: string
}

