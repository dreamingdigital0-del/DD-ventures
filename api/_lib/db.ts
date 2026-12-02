import { neon } from '@neondatabase/serverless'

/** Neon connection string. The Vercel ↔ Neon integration sets DATABASE_URL automatically. */
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
const localTest = process.env.LOCAL_PG_URL // test-only: run the same SQL against a local Postgres

type Row = Record<string, any>
export type Sql = (strings: TemplateStringsArray, ...values: any[]) => Promise<Row[]>

let cached: Sql | null | undefined

export const dbConfigured = () => Boolean(url || localTest)

export async function getSql(): Promise<Sql | null> {
  if (cached !== undefined) return cached
  if (localTest) {
    const { default: pg } = await import('pg')
    const pool = new pg.Pool({ connectionString: localTest })
    cached = async (strings, ...values) => {
      let text = strings[0]
      for (let i = 0; i < values.length; i++) text += `$${i + 1}${strings[i + 1]}`
      return (await pool.query(text, values)).rows
    }
  } else if (url) {
    cached = neon(url) as unknown as Sql
  } else cached = null
  return cached
}
