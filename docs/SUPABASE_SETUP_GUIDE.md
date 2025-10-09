# 🚀 Supabase Setup Guide - Complete Walkthrough

**Date**: January 8, 2025
**Application**: Siddu Platform
**Database**: PostgreSQL via Supabase
**Tier**: Free (up to 500MB database, 1GB file storage)

---

## 📋 Table of Contents

1. [Create Supabase Project](#step-1-create-supabase-project)
2. [Get API Keys](#step-2-get-api-keys)
3. [Configure Environment Variables](#step-3-configure-environment-variables)
4. [Database Schema Overview](#step-4-database-schema-overview)
5. [Create Database Tables](#step-5-create-database-tables)
6. [Set Up Row Level Security](#step-6-set-up-row-level-security)
7. [Configure Storage Buckets](#step-7-configure-storage-buckets)
8. [Test Connection](#step-8-test-connection)

---

## Step 1: Create Supabase Project

### 1.1 Sign Up / Sign In
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign in with GitHub (recommended) or email

### 1.2 Create New Project
1. Click "New Project"
2. Fill in project details:
   - **Organization**: Create new or select existing
   - **Project Name**: `siddu-platform`
   - **Database Password**: Generate strong password (SAVE THIS!)
   - **Region**: Choose closest to your users (e.g., `us-east-1`)
   - **Pricing Plan**: Free

3. Click "Create new project"
4. Wait 2-3 minutes for project to be provisioned

### 1.3 Project Created ✅
You should see your project dashboard with:
- Project URL
- API Keys
- Database connection string

---

## Step 2: Get API Keys

### 2.1 Navigate to Project Settings
1. Click on "Project Settings" (gear icon in sidebar)
2. Click on "API" in the left menu

### 2.2 Copy These Values
You'll need these for your `.env.local` file:

```
Project URL: https://[your-project-ref].supabase.co
anon public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**⚠️ IMPORTANT**:
- `anon public` key: Safe to use in frontend
- `service_role` key: NEVER expose in frontend (server-side only)

---

## Step 3: Configure Environment Variables

### 3.1 Create `.env.local` File
In your project root, create `.env.local`:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://[your-project-ref].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Database (for direct connections if needed)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[your-project-ref].supabase.co:5432/postgres

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3.2 Update `.env.example`
Update the example file with the new structure (already done).

### 3.3 Restart Development Server
```bash
# Kill current server
# Restart with new env vars
bun run dev
```

---

## Step 4: Database Schema Overview

### 4.1 Database Structure

Our database will have 6 main domains:

```
1. Authentication & Users
   - users (extends Supabase auth.users)
   - user_preferences
   - user_sessions

2. Movies Domain
   - movies
   - genres
   - movie_genres
   - cast_members
   - crew_members
   - people
   - movie_ratings
   - movie_reviews

3. Social Domain (Pulse)
   - pulses
   - pulse_comments
   - pulse_likes
   - user_follows
   - notifications

4. Talent Hub Domain
   - talent_profiles
   - casting_calls
   - applications
   - skills
   - talent_skills
   - portfolio_items

5. Awards Domain
   - awards
   - award_categories
   - nominations
   - winners
   - predictions

6. System & Admin
   - admin_logs
   - moderation_queue
   - system_settings
```

### 4.2 Total Tables: 30+ tables

---

## Step 5: Create Database Tables

### 5.1 Access SQL Editor
1. In Supabase Dashboard, click "SQL Editor" in sidebar
2. Click "New Query"

### 5.2 Run Schema Creation Scripts

I'll provide the complete SQL scripts in separate files:
- `DATABASE_SCHEMA_PART_1.sql` - Users & Movies
- `DATABASE_SCHEMA_PART_2.sql` - Social & Talent
- `DATABASE_SCHEMA_PART_3.sql` - Awards & Admin

**Execute each script in order.**

---

## Step 6: Set Up Row Level Security

### 6.1 Why RLS?
Row Level Security ensures users can only access their own data and authorized public data.

### 6.2 RLS Policies

I'll provide complete RLS policies in:
- `RLS_POLICIES.sql`

This includes policies for:
- Users can read their own data
- Users can update their own profiles
- Public data is readable by all
- Admin-only operations

---

## Step 7: Configure Storage Buckets

### 7.1 Create Storage Buckets
1. In Supabase Dashboard, click "Storage" in sidebar
2. Click "Create a new bucket"

### 7.2 Buckets to Create

**Bucket 1: avatars**
- Name: `avatars`
- Public: Yes
- File size limit: 2MB
- Allowed MIME types: `image/jpeg, image/png, image/webp`

**Bucket 2: movie-posters**
- Name: `movie-posters`
- Public: Yes
- File size limit: 5MB
- Allowed MIME types: `image/jpeg, image/png, image/webp`

**Bucket 3: movie-backdrops**
- Name: `movie-backdrops`
- Public: Yes
- File size limit: 10MB
- Allowed MIME types: `image/jpeg, image/png, image/webp`

**Bucket 4: portfolio**
- Name: `portfolio`
- Public: Yes
- File size limit: 20MB
- Allowed MIME types: `image/*, video/mp4, video/webm`

**Bucket 5: pulse-media**
- Name: `pulse-media`
- Public: Yes
- File size limit: 10MB
- Allowed MIME types: `image/*, video/mp4`

### 7.3 Storage Policies

For each bucket, set up policies:

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

-- Allow public read access
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Allow users to update their own files
CREATE POLICY "Users can update own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (auth.uid()::text = (storage.foldername(name))[1]);

-- Allow users to delete their own files
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (auth.uid()::text = (storage.foldername(name))[1]);
```

---

## Step 8: Test Connection

### 8.1 Install Supabase Client
```bash
bun add @supabase/supabase-js
```

### 8.2 Create Supabase Client
Create `src/lib/supabase/client.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### 8.3 Test Query
Create a test API route `src/app/api/test-db/route.ts`:

```typescript
import { supabase } from '@/lib/supabase/client'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .single()

    if (error) throw error

    return NextResponse.json({ 
      success: true, 
      message: 'Database connected!',
      data 
    })
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}
```

### 8.4 Test in Browser
Visit: `http://localhost:3000/api/test-db`

Expected response:
```json
{
  "success": true,
  "message": "Database connected!",
  "data": { "count": 0 }
}
```

---

## ✅ Setup Complete Checklist

- [ ] Supabase project created
- [ ] API keys copied
- [ ] Environment variables configured
- [ ] Database schema created (30+ tables)
- [ ] RLS policies applied
- [ ] Storage buckets created (5 buckets)
- [ ] Storage policies applied
- [ ] Supabase client installed
- [ ] Test connection successful

---

## 🎯 Next Steps

After completing this setup:
1. Implement API routes (50+ routes)
2. Connect frontend to backend
3. Implement authentication
4. Add seed data
5. Test all features

---

**Setup Guide Created**: January 8, 2025
**Ready for Implementation**: YES ✅
**Next Document**: Database Schema SQL Scripts

