/**
 * Storage Buckets Setup Script
 * 
 * Run this script once to create all required storage buckets in Supabase
 * 
 * Usage: bun run scripts/setup-storage-buckets.ts
 */

import { supabaseAdmin } from '@/lib/supabase/client'

interface BucketConfig {
  name: string
  public: boolean
  fileSizeLimit: number // in bytes
  allowedMimeTypes: string[]
}

const BUCKETS: BucketConfig[] = [
  {
    name: 'avatars',
    public: true,
    fileSizeLimit: 2 * 1024 * 1024, // 2MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  {
    name: 'movie-posters',
    public: true,
    fileSizeLimit: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  {
    name: 'movie-backdrops',
    public: true,
    fileSizeLimit: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  {
    name: 'portfolio',
    public: true,
    fileSizeLimit: 20 * 1024 * 1024, // 20MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'],
  },
  {
    name: 'pulse-media',
    public: true,
    fileSizeLimit: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4'],
  },
]

async function setupStorageBuckets() {
  if (!supabaseAdmin) {
    console.error('❌ Supabase admin client not configured')
    console.error('Make sure SUPABASE_SERVICE_ROLE_KEY is set in .env.local')
    process.exit(1)
  }

  console.log('🚀 Starting storage buckets setup...\n')

  // Get existing buckets
  const { data: existingBuckets, error: listError } = await supabaseAdmin.storage.listBuckets()

  if (listError) {
    console.error('❌ Error listing buckets:', listError)
    process.exit(1)
  }

  const existingBucketNames = existingBuckets?.map(b => b.name) || []
  console.log('📦 Existing buckets:', existingBucketNames.length > 0 ? existingBucketNames.join(', ') : 'None')
  console.log('')

  // Create each bucket
  for (const config of BUCKETS) {
    if (existingBucketNames.includes(config.name)) {
      console.log(`⏭️  Bucket "${config.name}" already exists, skipping...`)
      continue
    }

    console.log(`📦 Creating bucket: ${config.name}`)
    console.log(`   - Public: ${config.public}`)
    console.log(`   - Size limit: ${(config.fileSizeLimit / 1024 / 1024).toFixed(1)}MB`)
    console.log(`   - MIME types: ${config.allowedMimeTypes.join(', ')}`)

    const { data, error } = await supabaseAdmin.storage.createBucket(config.name, {
      public: config.public,
      fileSizeLimit: config.fileSizeLimit,
      allowedMimeTypes: config.allowedMimeTypes,
    })

    if (error) {
      console.error(`   ❌ Error creating bucket "${config.name}":`, error)
    } else {
      console.log(`   ✅ Bucket "${config.name}" created successfully!`)
    }
    console.log('')
  }

  // Verify all buckets exist
  const { data: finalBuckets, error: finalError } = await supabaseAdmin.storage.listBuckets()

  if (finalError) {
    console.error('❌ Error verifying buckets:', finalError)
    process.exit(1)
  }

  const finalBucketNames = finalBuckets?.map(b => b.name) || []
  const missingBuckets = BUCKETS.map(b => b.name).filter(name => !finalBucketNames.includes(name))

  console.log('📊 Setup Summary:')
  console.log(`   Total buckets configured: ${BUCKETS.length}`)
  console.log(`   Buckets created: ${finalBucketNames.length}`)
  console.log(`   Missing buckets: ${missingBuckets.length}`)

  if (missingBuckets.length > 0) {
    console.log(`   ⚠️  Missing: ${missingBuckets.join(', ')}`)
    console.log('\n❌ Setup incomplete. Please create missing buckets manually in Supabase Dashboard.')
    process.exit(1)
  }

  console.log('\n✅ All storage buckets are set up correctly!')
  console.log('\n📋 Next steps:')
  console.log('   1. Run seed data script: bun run scripts/seed-database.ts')
  console.log('   2. Test file upload: http://localhost:3000/api/test-upload')
  console.log('   3. Start using the application!')
}

// Run the setup
setupStorageBuckets()
  .then(() => {
    console.log('\n🎉 Storage setup complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error)
    process.exit(1)
  })

