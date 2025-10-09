/**
 * Database Adapter Interface
 * 
 * This file defines a cloud-agnostic interface for database operations.
 * You can swap between Supabase, PostgreSQL, MySQL, MongoDB, etc. without changing application code.
 * 
 * WHY THIS EXISTS (ELI5):
 * Imagine you have a toy that needs batteries. Instead of building the toy to only work with
 * one specific brand of battery, we make it work with ANY battery that fits.
 * 
 * This adapter is like the battery slot - it doesn't care if you use Duracell, Energizer,
 * or a rechargeable battery. As long as it provides power (database operations), it works!
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/**
 * Generic query result type
 */
export interface QueryResult<T = any> {
  data: T | null
  error: Error | null
  count?: number
}

/**
 * Query options for filtering, sorting, pagination
 */
export interface QueryOptions {
  filter?: Record<string, any>
  sort?: { field: string; order: 'asc' | 'desc' }[]
  limit?: number
  offset?: number
  select?: string[]
}

/**
 * Database Adapter Interface
 * All database implementations must follow this contract
 */
export interface DatabaseAdapter {
  // Connection management
  connect(): Promise<void>
  disconnect(): Promise<void>
  isConnected(): boolean

  // CRUD operations
  findOne<T>(table: string, id: string): Promise<QueryResult<T>>
  findMany<T>(table: string, options?: QueryOptions): Promise<QueryResult<T[]>>
  create<T>(table: string, data: Partial<T>): Promise<QueryResult<T>>
  update<T>(table: string, id: string, data: Partial<T>): Promise<QueryResult<T>>
  delete(table: string, id: string): Promise<QueryResult<boolean>>

  // Advanced operations
  query<T>(sql: string, params?: any[]): Promise<QueryResult<T>>
  transaction<T>(callback: (tx: DatabaseAdapter) => Promise<T>): Promise<T>
}

// ============================================================================
// SUPABASE IMPLEMENTATION
// ============================================================================

/**
 * Supabase Database Adapter
 * Implements the DatabaseAdapter interface using Supabase client
 */
export class SupabaseDatabaseAdapter implements DatabaseAdapter {
  private client: any // Supabase client instance
  private connected: boolean = false

  constructor(supabaseUrl: string, supabaseKey: string) {
    // Initialize Supabase client
    // Note: Actual implementation would use @supabase/supabase-js
    this.client = null // Placeholder
  }

  async connect(): Promise<void> {
    // Supabase is always connected (serverless)
    this.connected = true
  }

  async disconnect(): Promise<void> {
    this.connected = false
  }

  isConnected(): boolean {
    return this.connected
  }

  async findOne<T>(table: string, id: string): Promise<QueryResult<T>> {
    try {
      const { data, error } = await this.client
        .from(table)
        .select('*')
        .eq('id', id)
        .single()

      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async findMany<T>(table: string, options?: QueryOptions): Promise<QueryResult<T[]>> {
    try {
      let query = this.client.from(table).select('*', { count: 'exact' })

      // Apply filters
      if (options?.filter) {
        Object.entries(options.filter).forEach(([key, value]) => {
          query = query.eq(key, value)
        })
      }

      // Apply sorting
      if (options?.sort) {
        options.sort.forEach(({ field, order }) => {
          query = query.order(field, { ascending: order === 'asc' })
        })
      }

      // Apply pagination
      if (options?.limit) {
        query = query.limit(options.limit)
      }
      if (options?.offset) {
        query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
      }

      const { data, error, count } = await query

      return { data, error, count: count || undefined }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async create<T>(table: string, data: Partial<T>): Promise<QueryResult<T>> {
    try {
      const { data: result, error } = await this.client
        .from(table)
        .insert(data)
        .select()
        .single()

      return { data: result, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async update<T>(table: string, id: string, data: Partial<T>): Promise<QueryResult<T>> {
    try {
      const { data: result, error } = await this.client
        .from(table)
        .update(data)
        .eq('id', id)
        .select()
        .single()

      return { data: result, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async delete(table: string, id: string): Promise<QueryResult<boolean>> {
    try {
      const { error } = await this.client
        .from(table)
        .delete()
        .eq('id', id)

      return { data: !error, error }
    } catch (error) {
      return { data: false, error: error as Error }
    }
  }

  async query<T>(sql: string, params?: any[]): Promise<QueryResult<T>> {
    try {
      const { data, error } = await this.client.rpc('execute_sql', { sql, params })
      return { data, error }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async transaction<T>(callback: (tx: DatabaseAdapter) => Promise<T>): Promise<T> {
    // Supabase doesn't support transactions in the same way
    // This would need to be implemented using database functions
    throw new Error('Transactions not yet implemented for Supabase adapter')
  }
}

// ============================================================================
// POSTGRESQL IMPLEMENTATION (for self-hosted)
// ============================================================================

/**
 * PostgreSQL Database Adapter
 * Implements the DatabaseAdapter interface using pg (node-postgres)
 */
export class PostgreSQLDatabaseAdapter implements DatabaseAdapter {
  private pool: any // pg.Pool instance
  private connected: boolean = false

  constructor(connectionString: string) {
    // Initialize PostgreSQL pool
    // Note: Actual implementation would use 'pg' package
    this.pool = null // Placeholder
  }

  async connect(): Promise<void> {
    await this.pool.connect()
    this.connected = true
  }

  async disconnect(): Promise<void> {
    await this.pool.end()
    this.connected = false
  }

  isConnected(): boolean {
    return this.connected
  }

  async findOne<T>(table: string, id: string): Promise<QueryResult<T>> {
    try {
      const result = await this.pool.query(
        `SELECT * FROM ${table} WHERE id = $1 LIMIT 1`,
        [id]
      )
      return { data: result.rows[0] || null, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async findMany<T>(table: string, options?: QueryOptions): Promise<QueryResult<T[]>> {
    // Implementation similar to Supabase but using raw SQL
    // This is a simplified version
    try {
      const result = await this.pool.query(`SELECT * FROM ${table}`)
      return { data: result.rows, error: null, count: result.rowCount }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async create<T>(table: string, data: Partial<T>): Promise<QueryResult<T>> {
    // Implementation using INSERT statement
    throw new Error('Not yet implemented')
  }

  async update<T>(table: string, id: string, data: Partial<T>): Promise<QueryResult<T>> {
    // Implementation using UPDATE statement
    throw new Error('Not yet implemented')
  }

  async delete(table: string, id: string): Promise<QueryResult<boolean>> {
    // Implementation using DELETE statement
    throw new Error('Not yet implemented')
  }

  async query<T>(sql: string, params?: any[]): Promise<QueryResult<T>> {
    try {
      const result = await this.pool.query(sql, params)
      return { data: result.rows, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async transaction<T>(callback: (tx: DatabaseAdapter) => Promise<T>): Promise<T> {
    const client = await this.pool.connect()
    try {
      await client.query('BEGIN')
      const result = await callback(this)
      await client.query('COMMIT')
      return result
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
}

// ============================================================================
// FACTORY FUNCTION
// ============================================================================

/**
 * Create a database adapter based on environment configuration
 * 
 * This function reads environment variables and returns the appropriate adapter.
 * To switch databases, just change the environment variables!
 */
export function createDatabaseAdapter(): DatabaseAdapter {
  const dbType = process.env.DATABASE_TYPE || 'supabase'

  switch (dbType) {
    case 'supabase':
      return new SupabaseDatabaseAdapter(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_ANON_KEY!
      )
    
    case 'postgresql':
      return new PostgreSQLDatabaseAdapter(
        process.env.DATABASE_URL!
      )
    
    default:
      throw new Error(`Unsupported database type: ${dbType}`)
  }
}

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*
// In your application code:

import { createDatabaseAdapter } from '@/lib/adapters/database.adapter'

const db = createDatabaseAdapter()

// Find a user
const { data: user, error } = await db.findOne('users', '123')

// Find all movies
const { data: movies } = await db.findMany('movies', {
  filter: { genre: 'Action' },
  sort: [{ field: 'rating', order: 'desc' }],
  limit: 10
})

// Create a new review
const { data: review } = await db.create('reviews', {
  movieId: '456',
  userId: '123',
  rating: 5,
  content: 'Amazing movie!'
})

// To switch from Supabase to self-hosted PostgreSQL:
// Just change .env file:
// DATABASE_TYPE=postgresql
// DATABASE_URL=postgresql://user:pass@localhost:5432/siddu

// No code changes needed!
*/

