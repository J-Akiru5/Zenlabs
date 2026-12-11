import { Pool, type QueryResult, type QueryResultRow } from 'pg';

let pool: Pool | null = null;

function getPool(): Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env.local and start the local database (db/native/start.ps1).'
    );
  }

  pool = new Pool({
    connectionString,
    // Supabase's pooler caps total clients (15 in session mode). Serverless
    // instances multiply, so keep this small: 10 per instance exhausted the
    // pooler with only two warm functions.
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: true,
  });

  return pool;
}

/**
 * Runs a single parameterised query against the local Postgres instance.
 * Always pass user input through `params`; never interpolate it into `text`.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}

export async function pingDatabase(): Promise<boolean> {
  const { rows } = await query<{ ok: number }>('SELECT 1 AS ok');
  return rows[0]?.ok === 1;
}
