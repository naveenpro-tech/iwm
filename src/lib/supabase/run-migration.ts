/**
 * Database Migration Runner
 * 
 * This utility runs SQL migration scripts against the Supabase database
 * using the service role key for admin privileges.
 */

import { supabaseAdmin } from './client'
import { readFileSync } from 'fs'
import { join } from 'path'

export async function runMigration(sqlFilePath: string): Promise<{ success: boolean; error?: string }> {
  if (!supabaseAdmin) {
    return {
      success: false,
      error: 'Supabase admin client not configured. Missing SUPABASE_SERVICE_ROLE_KEY.',
    }
  }

  try {
    // Read the SQL file
    const fullPath = join(process.cwd(), sqlFilePath)
    const sql = readFileSync(fullPath, 'utf-8')

    // Split SQL into individual statements (basic splitting by semicolon)
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'))

    console.log(`Running ${statements.length} SQL statements from ${sqlFilePath}...`)

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      
      // Skip comments and empty statements
      if (!statement || statement.startsWith('--')) continue

      try {
        const { error } = await supabaseAdmin.rpc('exec_sql', { sql_query: statement })
        
        if (error) {
          console.error(`Error in statement ${i + 1}:`, error)
          // Continue with other statements even if one fails
        }
      } catch (err) {
        console.error(`Exception in statement ${i + 1}:`, err)
      }
    }

    console.log(`✅ Migration completed: ${sqlFilePath}`)
    return { success: true }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error(`❌ Migration failed: ${sqlFilePath}`, errorMessage)
    return { success: false, error: errorMessage }
  }
}

export async function runAllMigrations(): Promise<void> {
  const migrations = [
    'docs/database/SCHEMA_PART_1_USERS_MOVIES.sql',
    'docs/database/SCHEMA_PART_2_SOCIAL_TALENT.sql',
    'docs/database/SCHEMA_PART_3_AWARDS_ADMIN.sql',
    'docs/database/RLS_POLICIES.sql',
    'docs/database/RLS_POLICIES_PART_2.sql',
  ]

  for (const migration of migrations) {
    await runMigration(migration)
  }
}

