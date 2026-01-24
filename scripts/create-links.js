#!/usr/bin/env node

// Create N short links by calling the API.
// Config:
// - BACKEND_URL (default: http://localhost:3333)
// - TOTAL (default: 20)
// - ORIGIN (default: https://www.globo.com/)

const backendUrl = process.env.BACKEND_URL || 'http://localhost:3333'
const total = Number(process.env.TOTAL || 20)
const originalUrl = process.env.ORIGIN || 'https://www.globo.com/'

function generateShortCode(length = 10) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-'
  let out = ''
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

async function createLink(shortCode) {
  const res = await fetch(`${backendUrl}/links`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ originalUrl, shortCode })
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed: ${res.status}`)
  }
  return res.json()
}

async function createUniqueLink(used) {
  let attempts = 0
  while (attempts < 10) {
    const sc = generateShortCode(10)
    if (used.has(sc)) {
      attempts++
      continue
    }
    try {
      const data = await createLink(sc)
      used.add(sc)
      return data
    } catch (err) {
      // If conflict or validation, try again with a new code
      attempts++
      if (attempts >= 10) throw err
    }
  }
}

;(async () => {
  console.log(`Creating ${total} links on ${backendUrl} ...`)
  const used = new Set()
  let ok = 0
  for (let i = 0; i < total; i++) {
    try {
      const link = await createUniqueLink(used)
      ok++
      console.log(`OK ${ok}/${total}: ${link.shortCode} -> ${link.originalUrl}`)
    } catch (err) {
      console.error(`Failed at index ${i}:`, err.message)
    }
  }
  console.log(`Done. Created ${ok}/${total} links.`)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})

