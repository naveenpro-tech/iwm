/**
 * Database Connection Test API Route
 * 
 * Visit http://localhost:3000/api/test-db to verify your Supabase connection
 */

import { supabase, supabaseAdmin } from '@/lib/supabase/client'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const tests = []

    // Test 1: Check if Supabase client is configured
    tests.push({
      name: 'Supabase Client Configuration',
      status: supabase ? 'PASS' : 'FAIL',
      message: supabase ? 'Client configured successfully' : 'Client not configured',
    })

    // Test 2: Check if admin client is configured
    tests.push({
      name: 'Supabase Admin Client Configuration',
      status: supabaseAdmin ? 'PASS' : 'FAIL',
      message: supabaseAdmin ? 'Admin client configured successfully' : 'Admin client not configured',
    })

    // Test 3: Test database connection by querying genres table
    try {
      const { data: genres, error: genresError } = await supabase
        .from('genres')
        .select('count')
        .limit(1)

      if (genresError) {
        tests.push({
          name: 'Database Connection (genres table)',
          status: 'FAIL',
          message: `Error: ${genresError.message}`,
          details: genresError,
        })
      } else {
        tests.push({
          name: 'Database Connection (genres table)',
          status: 'PASS',
          message: 'Successfully connected to database',
          data: genres,
        })
      }
    } catch (err) {
      tests.push({
        name: 'Database Connection (genres table)',
        status: 'FAIL',
        message: err instanceof Error ? err.message : 'Unknown error',
      })
    }

    // Test 4: Check if tables exist
    if (supabaseAdmin) {
      try {
        const { data: tables, error: tablesError } = await supabaseAdmin
          .from('information_schema.tables')
          .select('table_name')
          .eq('table_schema', 'public')
          .order('table_name')

        if (tablesError) {
          tests.push({
            name: 'Database Tables Check',
            status: 'FAIL',
            message: `Error: ${tablesError.message}`,
          })
        } else {
          const tableNames = tables?.map((t: any) => t.table_name) || []
          tests.push({
            name: 'Database Tables Check',
            status: tableNames.length > 0 ? 'PASS' : 'FAIL',
            message: `Found ${tableNames.length} tables`,
            data: tableNames,
          })
        }
      } catch (err) {
        tests.push({
          name: 'Database Tables Check',
          status: 'FAIL',
          message: err instanceof Error ? err.message : 'Unknown error',
        })
      }
    }

    // Test 5: Check storage buckets
    try {
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets()

      if (bucketsError) {
        tests.push({
          name: 'Storage Buckets Check',
          status: 'FAIL',
          message: `Error: ${bucketsError.message}`,
        })
      } else {
        const bucketNames = buckets?.map(b => b.name) || []
        const expectedBuckets = ['avatars', 'movie-posters', 'movie-backdrops', 'portfolio', 'pulse-media']
        const missingBuckets = expectedBuckets.filter(b => !bucketNames.includes(b))

        tests.push({
          name: 'Storage Buckets Check',
          status: missingBuckets.length === 0 ? 'PASS' : 'WARN',
          message: missingBuckets.length === 0 
            ? `All ${expectedBuckets.length} buckets found` 
            : `Missing buckets: ${missingBuckets.join(', ')}`,
          data: {
            found: bucketNames,
            expected: expectedBuckets,
            missing: missingBuckets,
          },
        })
      }
    } catch (err) {
      tests.push({
        name: 'Storage Buckets Check',
        status: 'FAIL',
        message: err instanceof Error ? err.message : 'Unknown error',
      })
    }

    // Calculate overall status
    const failedTests = tests.filter(t => t.status === 'FAIL')
    const warnTests = tests.filter(t => t.status === 'WARN')
    const passedTests = tests.filter(t => t.status === 'PASS')

    const overallStatus = failedTests.length > 0 ? 'FAIL' : warnTests.length > 0 ? 'WARN' : 'PASS'

    return NextResponse.json({
      success: overallStatus === 'PASS',
      status: overallStatus,
      summary: {
        total: tests.length,
        passed: passedTests.length,
        warnings: warnTests.length,
        failed: failedTests.length,
      },
      tests,
      timestamp: new Date().toISOString(),
    }, {
      status: overallStatus === 'FAIL' ? 500 : 200,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      status: 'ERROR',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    }, {
      status: 500,
    })
  }
}

