# 🚀 Quick Supabase Setup Instructions

**Your Supabase Project**: https://bxljjvwyiimlfulmcpll.supabase.co

---

## ✅ What's Already Done

1. ✅ `.env.local` file created with your credentials
2. ✅ `@supabase/supabase-js` package installed
3. ✅ Supabase client configuration created (`src/lib/supabase/client.ts`)

---

## 📋 What You Need to Do (10 minutes)

### Step 1: Run Database Schema Scripts (5 minutes)

1. **Open Supabase Dashboard**:
   - Go to: https://supabase.com/dashboard/project/bxljjvwyiimlfulmcpll
   - Click on "SQL Editor" in the left sidebar

2. **Run Schema Part 1** (Users & Movies):
   - Click "New Query"
   - Copy the entire contents of `docs/database/SCHEMA_PART_1_USERS_MOVIES.sql`
   - Paste into the SQL editor
   - Click "Run" (or press Cmd/Ctrl + Enter)
   - Wait for "Success" message

3. **Run Schema Part 2** (Social & Talent):
   - Click "New Query" again
   - Copy the entire contents of `docs/database/SCHEMA_PART_2_SOCIAL_TALENT.sql`
   - Paste into the SQL editor
   - Click "Run"
   - Wait for "Success" message

4. **Run Schema Part 3** (Awards & Admin):
   - Click "New Query" again
   - Copy the entire contents of `docs/database/SCHEMA_PART_3_AWARDS_ADMIN.sql`
   - Paste into the SQL editor
   - Click "Run"
   - Wait for "Success" message

5. **Run RLS Policies Part 1**:
   - Click "New Query" again
   - Copy the entire contents of `docs/database/RLS_POLICIES.sql`
   - Paste into the SQL editor
   - Click "Run"
   - Wait for "Success" message

6. **Run RLS Policies Part 2**:
   - Click "New Query" again
   - Copy the entire contents of `docs/database/RLS_POLICIES_PART_2.sql`
   - Paste into the SQL editor
   - Click "Run"
   - Wait for "Success" message

---

### Step 2: Create Storage Buckets (5 minutes)

1. **Go to Storage**:
   - In Supabase Dashboard, click "Storage" in the left sidebar
   - Click "Create a new bucket"

2. **Create Bucket 1: avatars**
   - Name: `avatars`
   - Public bucket: ✅ Yes
   - File size limit: `2097152` (2MB)
   - Allowed MIME types: `image/jpeg,image/png,image/webp`
   - Click "Create bucket"

3. **Create Bucket 2: movie-posters**
   - Name: `movie-posters`
   - Public bucket: ✅ Yes
   - File size limit: `5242880` (5MB)
   - Allowed MIME types: `image/jpeg,image/png,image/webp`
   - Click "Create bucket"

4. **Create Bucket 3: movie-backdrops**
   - Name: `movie-backdrops`
   - Public bucket: ✅ Yes
   - File size limit: `10485760` (10MB)
   - Allowed MIME types: `image/jpeg,image/png,image/webp`
   - Click "Create bucket"

5. **Create Bucket 4: portfolio**
   - Name: `portfolio`
   - Public bucket: ✅ Yes
   - File size limit: `20971520` (20MB)
   - Allowed MIME types: `image/*,video/mp4,video/webm`
   - Click "Create bucket"

6. **Create Bucket 5: pulse-media**
   - Name: `pulse-media`
   - Public bucket: ✅ Yes
   - File size limit: `10485760` (10MB)
   - Allowed MIME types: `image/*,video/mp4`
   - Click "Create bucket"

---

### Step 3: Verify Setup (1 minute)

1. **Check Tables**:
   - In Supabase Dashboard, click "Table Editor"
   - You should see 30+ tables listed

2. **Check Storage**:
   - Click "Storage"
   - You should see 5 buckets listed

---

## ✅ After You Complete These Steps

Once you've run all the SQL scripts and created the storage buckets, come back here and type:

**"Setup complete"**

Then I will:
1. ✅ Create a test API route to verify database connection
2. ✅ Test authentication
3. ✅ Create seed data for testing
4. ✅ Verify all features work

---

## 🆘 If You Encounter Errors

### Common Issues:

**Error: "relation already exists"**
- This means the table was already created
- You can safely ignore this error
- Or drop the table first: `DROP TABLE IF EXISTS table_name CASCADE;`

**Error: "permission denied"**
- Make sure you're logged into the correct Supabase project
- Check that you're using the SQL Editor in the dashboard

**Error: "syntax error"**
- Make sure you copied the ENTIRE SQL file
- Don't miss the first or last lines

---

## 📊 What Gets Created

### Database Tables (30+)
- ✅ 3 User tables
- ✅ 13 Movie tables
- ✅ 6 Social/Pulse tables
- ✅ 7 Talent Hub tables
- ✅ 5 Awards tables
- ✅ 8 Admin/System tables

### Security
- ✅ Row Level Security on all tables
- ✅ Admin-only operations protected
- ✅ User data isolation

### Storage
- ✅ 5 public storage buckets
- ✅ File size limits
- ✅ MIME type restrictions

---

**Ready? Go to your Supabase Dashboard and start with Step 1!**

Dashboard URL: https://supabase.com/dashboard/project/bxljjvwyiimlfulmcpll

