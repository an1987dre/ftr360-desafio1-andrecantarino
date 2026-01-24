import Fastify from 'fastify'
import cors from '@fastify/cors'
import { env } from './env.js'
import { db } from './db/drizzle.js'
import { links } from './db/schema.js'
import { and, asc, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { uploadCsvToObjectStorage } from './s3.js'
import crypto from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

const app = Fastify({ logger: true })

await app.register(cors, {
  origin: true,
  credentials: false
})

const createLinkBody = z.object({
  originalUrl: z.string().url('originalUrl must be a valid URL'),
  shortCode: z
    .string()
    .min(3)
    .max(40)
    .regex(/^[a-zA-Z0-9_-]+$/, 'shortCode must be alphanumeric, dash or underscore')
})

app.post('/links', async (request, reply) => {
  const { originalUrl, shortCode } = createLinkBody.parse(request.body)

  const existing = await db.query.links.findFirst({
    where: (l, { eq }) => eq(l.shortCode, shortCode)
  })
  if (existing) {
    return reply.status(409).send({ message: 'Short code already exists' })
  }

  const [inserted] = await db
    .insert(links)
    .values({ originalUrl, shortCode })
    .returning()

  return reply.status(201).send(inserted)
})

app.delete('/links/:shortCode', async (request, reply) => {
  const params = z.object({ shortCode: z.string() }).parse(request.params)

  const result = await db.delete(links).where(eq(links.shortCode, params.shortCode)).returning()
  if (result.length === 0) {
    return reply.status(404).send({ message: 'Not found' })
  }
  return reply.status(204).send()
})

app.get('/links', async (request, reply) => {
  const query = z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      // Força paginação de 5 itens por página
      limit: z.coerce.number().int().min(5).max(5).default(5),
      order: z.enum(['asc', 'desc']).default('desc')
    })
    .parse(request.query)

  const offset = (query.page - 1) * query.limit
  const rows = await db
    .select()
    .from(links)
    .orderBy(query.order === 'desc' ? desc(links.createdAt) : asc(links.createdAt))
    .limit(query.limit)
    .offset(offset)

  return reply.send({ data: rows, page: query.page, limit: query.limit })
})

app.get('/links/:shortCode', async (request, reply) => {
  const params = z.object({ shortCode: z.string() }).parse(request.params)
  const item = await db.query.links.findFirst({
    where: (l, { eq }) => eq(l.shortCode, params.shortCode)
  })
  if (!item) return reply.status(404).send({ message: 'Not found' })
  return reply.send(item)
})

// Increments access and returns the original URL
app.get('/links/:shortCode/original', async (request, reply) => {
  const params = z.object({ shortCode: z.string() }).parse(request.params)

  const item = await db.query.links.findFirst({
    where: (l, { eq }) => eq(l.shortCode, params.shortCode)
  })
  if (!item) return reply.status(404).send({ message: 'Not found' })

  await db
    .update(links)
    .set({ accessCount: (item.accessCount ?? 0) + 1 })
    .where(eq(links.id, item.id))

  return reply.send({ originalUrl: item.originalUrl })
})

// Explicit endpoint to increment access count (if frontend wants control)
app.post('/links/:shortCode/access', async (request, reply) => {
  const params = z.object({ shortCode: z.string() }).parse(request.params)
  const item = await db.query.links.findFirst({
    where: (l, { eq }) => eq(l.shortCode, params.shortCode)
  })
  if (!item) return reply.status(404).send({ message: 'Not found' })

  const [updated] = await db
    .update(links)
    .set({ accessCount: (item.accessCount ?? 0) + 1 })
    .where(eq(links.id, item.id))
    .returning()

  return reply.send(updated)
})

app.get('/export/csv', async (request, reply) => {
  // Fetch in batches for memory efficiency (simple pagination)
  const batchSize = 1000
  let page = 1
  const csvHeader = 'original_url,short_code,access_count,created_at\n'
  let csvContent = csvHeader

  while (true) {
    const rows = await db
      .select()
      .from(links)
      .orderBy(asc(links.id))
      .limit(batchSize)
      .offset((page - 1) * batchSize)

    if (rows.length === 0) break

    for (const row of rows) {
      // Naive CSV escaping: wrap in double quotes and escape internal quotes
      const original = `"${row.originalUrl.replaceAll('"', '""')}"`
      const code = `"${row.shortCode.replaceAll('"', '""')}"`
      const count = row.accessCount ?? 0
      const created = row.createdAt?.toISOString?.() ?? new Date(row.createdAt as unknown as string).toISOString()
      csvContent += `${original},${code},${count},${created}\n`
    }
    page++
  }

  // Caminho local para salvar o CSV
  // Save under server/src/uploads regardless of dev (src) or build (dist) runtime
  const dirName = path.basename(path.resolve(__dirname))
  const uploadsDir =
    dirName === 'dist'
      ? path.resolve(__dirname, '../src/uploads')
      : path.resolve(__dirname, './uploads')
  const date = new Date()
  const fileName = `${date.toISOString().slice(0, 10)}-${date.getTime()}.csv`
  const filePath = path.join(uploadsDir, fileName)

  await fs.mkdir(uploadsDir, { recursive: true })
  await fs.writeFile(filePath, csvContent, 'utf8')

  // Fallback local por padrão; só envia para S3 se explicitamente solicitado
  const q = request.query as { useS3?: string } | undefined
  const useS3 = q?.useS3 === '1' || q?.useS3 === 'true'
  const hasAws =
    Boolean(env.AWS_S3_BUCKET) &&
    Boolean(env.AWS_ACCESS_KEY_ID) &&
    Boolean(env.AWS_SECRET_ACCESS_KEY)

  if (!hasAws || !useS3) {
    reply.header('Content-Type', 'text/csv; charset=utf-8')
    reply.header('Content-Disposition', `attachment; filename="${fileName}"`)
    // Evita erros de leitura em ambientes sem volume montado: envia o conteúdo já gerado
    return reply.send(csvContent)
  }

  const key = `exports/links-${crypto.randomUUID()}.csv`
  try {
    const publicUrl = await uploadCsvToObjectStorage({
      key,
      csvContent,
      contentType: 'text/csv; charset=utf-8'
    })
    return reply.send({ url: publicUrl, key })
  } catch (err) {
    request.log.error(err)
    return reply.status(500).send({ message: 'CSV upload failed' })
  }
})

// Health check
app.get('/ping', async (_request, reply) => {
  return reply.type('text/plain').send('pong')
})

const start = async () => {
  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' })
    app.log.info(`HTTP server running on :${env.PORT}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()

