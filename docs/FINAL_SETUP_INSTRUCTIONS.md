# 🎯 Final Setup Instructions - Complete Your Siddu Platform

**Status**: Database schema complete, ready for final setup
**Time Required**: 5 minutes

---

## ✅ What's Already Done

1. ✅ Database schema created (42 tables)
2. ✅ Row Level Security policies applied
3. ✅ Supabase client configured
4. ✅ Test API route created
5. ✅ Setup scripts created
6. ✅ Seed data prepared (Telugu & English movies)

---

## 🚀 Final Setup Steps (5 Minutes)

### Step 1: Create Storage Buckets (2 minutes)

Run this command in your terminal:

```bash
bun run setup:storage
```

This will create all 5 storage buckets:
- avatars (2MB, images)
- movie-posters (5MB, images)
- movie-backdrops (10MB, images)
- portfolio (20MB, images/videos)
- pulse-media (10MB, images/videos)

**Expected Output**:
```
🚀 Starting storage buckets setup...
📦 Creating bucket: avatars
   ✅ Bucket "avatars" created successfully!
...
✅ All storage buckets are set up correctly!
```

---

### Step 2: Seed Database with Sample Data (3 minutes)

Run this command:

```bash
bun run seed:db
```

This will populate your database with:
- **9 people** (Telugu & Hollywood actors/directors)
- **5 movies** (3 Telugu, 2 English)
- **18 genres** (already in database)
- Cast and crew relationships

**Sample Data Included**:

**Telugu Movies**:
1. RRR (2022) - Action/Drama/History
2. Pushpa: The Rise (2021) - Action/Crime/Drama
3. Sarkaru Vaari Paata (2022) - Action/Drama/Thriller

**English Movies**:
1. Inception (2010) - Action/Sci-Fi/Thriller
2. The Dark Knight (2008) - Action/Crime/Drama/Thriller

**People**:
- Mahesh Babu, Prabhas, Allu Arjun
- S. S. Rajamouli, Samantha, Rashmika
- Leonardo DiCaprio, Christopher Nolan, Scarlett Johansson

---

### Step 3: Verify Everything Works (1 minute)

Visit this URL in your browser:

```
http://localhost:3000/api/test-db
```

**Expected Response**:
```json
{
  "success": true,
  "status": "PASS",
  "summary": {
    "total": 5,
    "passed": 5,
    "warnings": 0,
    "failed": 0
  },
  "tests": [
    {
      "name": "Supabase Client Configuration",
      "status": "PASS"
    },
    {
      "name": "Database Connection",
      "status": "PASS"
    },
    {
      "name": "Database Tables Check",
      "status": "PASS",
      "message": "Found 42 tables"
    },
    {
      "name": "Storage Buckets Check",
      "status": "PASS",
      "message": "All 5 buckets found"
    }
  ]
}
```

---

## 🎯 Alternative: Run Everything at Once

If you want to run both steps together:

```bash
bun run setup:all
```

This runs:
1. Storage bucket setup
2. Database seeding

---

## 🧪 Test Your Application

### Test 1: View Movies
```
http://localhost:3000/movies
```

Should show the 5 seeded movies (Telugu & English)

### Test 2: View Movie Details
```
http://localhost:3000/movies/[movie-id]
```

Should show full movie details with cast and crew

### Test 3: Admin Dashboard
```
http://localhost:3000/admin
```

Should show admin dashboard (currently with mock data)

---

## 📊 What You'll Have After Setup

### Database
- ✅ 42 tables with proper relationships
- ✅ Row Level Security enabled
- ✅ Sample data (5 movies, 9 people)
- ✅ Genres, cast, crew relationships

### Storage
- ✅ 5 storage buckets configured
- ✅ File size limits set
- ✅ MIME type restrictions
- ✅ Public access enabled

### Application
- ✅ Supabase client configured
- ✅ Test endpoints working
- ✅ Ready for development

---

## 🔧 Troubleshooting

### Error: "Supabase admin client not configured"
**Solution**: Make sure `.env.local` exists with `SUPABASE_SERVICE_ROLE_KEY`

### Error: "Bucket already exists"
**Solution**: This is fine! The script will skip existing buckets

### Error: "Error inserting movie"
**Solution**: Check if the movie already exists. You can clear data and re-run:
```bash
# Clear movies (optional)
# Then re-run seed
bun run seed:db
```

### No movies showing on frontend
**Solution**: 
1. Check API route works: `http://localhost:3000/api/test-db`
2. Verify seed data: Check Supabase Dashboard → Table Editor → movies
3. Check browser console for errors

---

## 📁 Files Created

```
✅ scripts/setup-storage-buckets.ts  # Storage setup script
✅ scripts/seed-database.ts          # Database seeding script
✅ package.json                      # Updated with new scripts
```

---

## 🎯 Next Steps After Setup

Once setup is complete, you can:

1. **Add More Movies**
   - Use admin panel to import from TMDB
   - Or manually add via Supabase Dashboard

2. **Create User Accounts**
   - Sign up via the app
   - Test authentication flow

3. **Test Features**
   - Create reviews
   - Add to watchlist
   - Create collections
   - Post pulses

4. **Customize**
   - Add your own branding
   - Customize themes
   - Add more features

---

## 🚀 Ready to Start?

Run these commands in order:

```bash
# 1. Create storage buckets
bun run setup:storage

# 2. Seed database
bun run seed:db

# 3. Test everything
# Visit: http://localhost:3000/api/test-db
```

Or run everything at once:

```bash
bun run setup:all
```

---

**That's it! Your Siddu Platform will be fully set up and ready to use!** 🎉

**Questions?** Check the troubleshooting section above or review the logs from the setup scripts.

