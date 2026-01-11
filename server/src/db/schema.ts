import { pgTable, serial, text, timestamp, integer, index, uniqueIndex } from 'drizzle-orm/pg-core'

export const links = pgTable(
  'links',
  {
    id: serial('id').primaryKey(),
    originalUrl: text('original_url').notNull(),
    shortCode: text('short_code').notNull(),
    accessCount: integer('access_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: false }).notNull().defaultNow()
  },
  (table) => {
    return {
      shortCodeIdx: uniqueIndex('links_short_code_idx').on(table.shortCode),
      createdAtIdx: index('links_created_at_idx').on(table.createdAt)
    }
  }
)

export type Link = typeof links.$inferSelect
export type NewLink = typeof links.$inferInsert

