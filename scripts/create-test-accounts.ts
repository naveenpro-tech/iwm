#!/usr/bin/env bun

/**
 * Create Permanent Test Accounts for Playwright Tests
 * 
 * This script creates two permanent test accounts in Supabase:
 * 1. Normal User Account (testuser@testmail.com)
 * 2. Admin User Account (testadmin@testmail.com)
 * 
 * Run with: bun run scripts/create-test-accounts.ts
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables!')
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

const TEST_ACCOUNTS = [
  {
    email: 'testuser@testmail.com',
    password: 'Test123456!',
    username: 'testuser_normal',
    fullName: 'Test User Normal',
    isAdmin: false,
  },
  {
    email: 'testadmin@testmail.com',
    password: 'Admin123456!',
    username: 'testuser_admin',
    fullName: 'Test User Admin',
    isAdmin: true,
  },
]

async function createTestAccount(account: typeof TEST_ACCOUNTS[0]) {
  console.log(`\n📝 Creating account: ${account.email}`)

  try {
    // 1. Check if user already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers()
    const existingUser = existingUsers?.users.find(u => u.email === account.email)

    let userId: string

    if (existingUser) {
      console.log(`   ℹ️  User already exists: ${existingUser.id}`)
      userId = existingUser.id

      // Update password
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        userId,
        { password: account.password }
      )

      if (updateError) {
        console.error(`   ❌ Error updating password:`, updateError.message)
        return false
      }

      console.log(`   ✅ Password updated`)
    } else {
      // 2. Create auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: account.email,
        password: account.password,
        email_confirm: true, // Auto-confirm email
      })

      if (authError) {
        console.error(`   ❌ Error creating auth user:`, authError.message)
        return false
      }

      if (!authData.user) {
        console.error(`   ❌ No user data returned`)
        return false
      }

      userId = authData.user.id
      console.log(`   ✅ Auth user created: ${userId}`)
    }

    // 3. Check if profile exists
    const { data: existingProfile } = await supabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .single()

    if (existingProfile) {
      // Update existing profile
      const { error: updateError } = await supabase
        .from('users')
        .update({
          username: account.username,
          full_name: account.fullName,
          is_admin: account.isAdmin,
        })
        .eq('id', userId)

      if (updateError) {
        console.error(`   ❌ Error updating profile:`, updateError.message)
        return false
      }

      console.log(`   ✅ Profile updated`)
    } else {
      // Create new profile
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: userId,
          username: account.username,
          full_name: account.fullName,
          is_admin: account.isAdmin,
        })

      if (profileError) {
        console.error(`   ❌ Error creating profile:`, profileError.message)
        return false
      }

      console.log(`   ✅ Profile created`)
    }

    console.log(`   ✅ Account ready: ${account.email}`)
    return true
  } catch (error) {
    console.error(`   ❌ Unexpected error:`, error)
    return false
  }
}

async function main() {
  console.log('🚀 Creating permanent test accounts for Playwright tests...\n')

  let successCount = 0
  let failCount = 0

  for (const account of TEST_ACCOUNTS) {
    const success = await createTestAccount(account)
    if (success) {
      successCount++
    } else {
      failCount++
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log(`✅ Successfully created/updated: ${successCount} accounts`)
  console.log(`❌ Failed: ${failCount} accounts`)
  console.log('='.repeat(60))

  if (failCount > 0) {
    process.exit(1)
  }

  console.log('\n📋 Test Credentials:')
  console.log('─'.repeat(60))
  TEST_ACCOUNTS.forEach(account => {
    console.log(`\n${account.isAdmin ? '👑 Admin' : '👤 Normal'} User:`)
    console.log(`   Email:    ${account.email}`)
    console.log(`   Password: ${account.password}`)
    console.log(`   Username: ${account.username}`)
  })
  console.log('\n' + '─'.repeat(60))
}

main()

