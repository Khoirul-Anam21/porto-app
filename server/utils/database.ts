import { Pool, PoolClient, Client } from 'pg'

let pool: Pool | null = null

// --- Cloudflare (Hyperdrive) support -------------------------------------
// On Cloudflare Pages/Workers there is no long-lived Node process to hold a
// shared Pool. The HYPERDRIVE binding (see wrangler.jsonc) provides a
// connection string instead; we open a short-lived Client per query and
// Hyperdrive does the real connection pooling to the database.
// server/middleware/cloudflare-env.ts hands the binding to this module.
let hyperdriveUrl: string | null = null

export function setHyperdriveConnectionString(url: string): void {
  hyperdriveUrl = url
}

const isCloudflareWorker =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'

/**
 * Get or create the database connection pool
 * Reuses connections for efficiency
 */
export function getPool(): Pool {
  if (!pool) {
    const config = useRuntimeConfig()
    
    console.log('🔌 Creating database connection pool...')
    console.log('   Host:', config.dbHost)
    console.log('   Port:', config.dbPort)
    console.log('   Database:', config.dbName)
    
    pool = new Pool({
      host: config.dbHost,
      port: parseInt(config.dbPort),
      database: config.dbName,
      user: config.dbUser,
      password: config.dbPassword,
      ssl: {
        rejectUnauthorized: false // Required for Aiven
      },
      // Connection pool settings - OPTIMIZED for Aiven free tier
      max: 5,                      // ⬇️ Reduced from 20 (Aiven free tier ~20 total)
      min: 1,                      // Keep at least 1 connection ready
      idleTimeoutMillis: 10000,    // ⬇️ Close idle connections after 10s
      connectionTimeoutMillis: 5000, // Increase connection timeout
      statement_timeout: 30000, // Statement timeout 30s
    })

    // Handle pool errors
    pool.on('error', (err) => {
      console.error('❌ Pool error:', err.message)
    })

    pool.on('connect', () => {
      console.log('✅ New connection created')
    })

    pool.on('remove', () => {
      console.log('♻️  Connection removed from pool')
    })

    console.log('✅ Connection pool created (max 5 connections)')
  }

  return pool
}

/**
 * Execute a query and automatically release the connection
 * Usage: await query('SELECT * FROM table WHERE id = $1', [id])
 */
export async function query(
  text: string,
  params: any[] = []
): Promise<any[]> {
  if (hyperdriveUrl) {
    return queryViaHyperdrive(text, params)
  }
  if (isCloudflareWorker) {
    throw new Error(
      'HYPERDRIVE binding not found. Add a "hyperdrive" binding named HYPERDRIVE to wrangler.jsonc.'
    )
  }

  const pool = getPool()
  const client = await pool.connect()

  /* pg-pool removes its own 'error' listener from a client for as long as that
     client is checked out (see _acquireClient), and puts it back on release.
     So in this window a socket reset - an Aiven idle disconnect, a network
     blip - reaches an EventEmitter with no 'error' listener and takes the
     whole process down. The pool's own `pool.on('error')` does not cover it:
     that one only ever sees clients sitting idle in the pool.

     Awaiting the query is not enough either. A reset mid-query rejects the
     query promise AND makes the client emit its own 'Connection terminated
     unexpectedly' - two separate things, and the catch below only sees the
     first. Both reset windows were verified to kill the dev server. */
  const onClientError = (err: any) => {
    console.error('❌ Connection lost while query was in flight:', err.message)
  }
  client.on('error', onClientError)

  try {
    // Set query timeout
    await client.query('SET statement_timeout = 30000')

    const result = await client.query(text, params)
    return result.rows
  } catch (err: any) {
    console.error('❌ Database query error:', {
      message: err.message,
      code: err.code,
      query: text.substring(0, 100) + '...'
    })
    throw err
  } finally {
    // hand the client back to pg-pool's own idle listener, never leaving it
    // with no listener at all
    client.removeListener('error', onClientError)
    // Always release connection back to pool
    try {
      client.release()
    } catch (releaseErr: any) {
      console.error('❌ Error releasing connection:', releaseErr.message)
    }
  }
}

/**
 * Cloudflare path: one short-lived client per query via Hyperdrive.
 * No session-level SET statements here: Hyperdrive pools in transaction
 * mode, so session state would leak between requests.
 */
async function queryViaHyperdrive(
  text: string,
  params: any[]
): Promise<any[]> {
  const client = new Client({ connectionString: hyperdriveUrl! })
  // a standalone Client has no 'error' listener of its own either, so the
  // same mid-query reset would go unhandled here
  const onClientError = (err: any) => {
    console.error('❌ Connection lost while query was in flight:', err.message)
  }
  client.on('error', onClientError)
  await client.connect()

  try {
    const result = await client.query(text, params)
    return result.rows
  } catch (err: any) {
    console.error('❌ Database query error:', {
      message: err.message,
      code: err.code,
      query: text.substring(0, 100) + '...'
    })
    throw err
  } finally {
    try {
      await client.end()
    } catch (endErr: any) {
      console.error('❌ Error closing client:', endErr.message)
    }
  }
}

/**
 * Execute a single row query
 * Returns first row or null
 */
export async function queryOne(
  text: string,
  params: any[] = []
): Promise<any | null> {
  const rows = await query(text, params)
  return rows.length > 0 ? rows[0] : null
}

/**
 * Close the pool (useful for graceful shutdown)
 */
export async function closePool(): Promise<void> {
  if (pool) {
    try {
      await pool.end()
      console.log('✅ Connection pool closed')
    } catch (err: any) {
      console.error('❌ Error closing pool:', err.message)
    }
    pool = null
  }
}
