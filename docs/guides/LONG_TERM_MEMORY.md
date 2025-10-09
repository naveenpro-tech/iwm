# 🧠 Long-Term Memory Document - Siddu Platform

## What is This Document? (Explain Like I'm 5)

Imagine you have a robot helper (AI) that helps you build things. But every time you turn it off and on again, it forgets everything!

This document is like a **notebook** that the robot can read to remember:
- What we built
- Why we made certain choices
- How everything works
- What to do when things break
- What to build next

**For AI Agents**: This is your source of truth. Read this before making any changes!

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Decisions](#architecture-decisions)
3. [Technology Stack](#technology-stack)
4. [Domain Structure](#domain-structure)
5. [Key Features](#key-features)
6. [Removed Features](#removed-features)
7. [How to Add New Features](#how-to-add-new-features)
8. [Common Tasks](#common-tasks)
9. [Troubleshooting](#troubleshooting)
10. [Future Roadmap](#future-roadmap)

---

## 1. Project Overview

### What is Siddu Platform?

Siddu Platform is an **entertainment discovery and social platform** focused on movies, awards, and talent marketplace.

**Core Value Proposition:**
- Discover movies with rich metadata (cast, crew, ratings, reviews)
- Engage with community through Pulse (social feed)
- Connect talent with opportunities (casting calls, applications)
- Track awards and predictions

**Target Users:**
- Movie enthusiasts
- Film industry professionals
- Talent (actors, directors, crew)
- Casting directors

---

## 2. Architecture Decisions

### Decision 1: Monolithic Architecture (Current)

**Decision**: Use a monolithic Next.js application
**Date**: 2025-01-08
**Rationale**:
- Simpler to develop and deploy
- Faster iteration for MVP
- Lower operational complexity
- Easier for AI agents to manage

**When to Reconsider**: When we reach 100,000+ users or need independent scaling

---

### Decision 2: Cloud-Agnostic Design

**Decision**: Use adapter pattern for all external dependencies
**Date**: 2025-01-08
**Rationale**:
- Avoid vendor lock-in
- Can migrate from Vercel/Supabase to self-hosted
- Flexibility to switch providers
- Future-proof architecture

**Implementation**:
- Database Adapter (`lib/adapters/database.adapter.ts`)
- Storage Adapter (`lib/adapters/storage.adapter.ts`)
- Auth Adapter (`lib/adapters/auth.adapter.ts`)

---

### Decision 3: Domain-Driven Design

**Decision**: Organize code by business domains
**Date**: 2025-01-08
**Rationale**:
- Clear boundaries between features
- Easier to extract into microservices later
- Better code organization
- Easier for new developers (and AI) to understand

**Domains**:
- Movies (`lib/domains/movies/`)
- Pulse/Social (`lib/domains/pulse/`)
- Talent (`lib/domains/talent/`)
- Users (`lib/domains/users/`)
- Search (`lib/domains/search/`)
- Awards (`lib/domains/awards/`)

---

### Decision 4: Bun Runtime

**Decision**: Use Bun instead of Node.js
**Date**: 2025-01-08
**Rationale**:
- 3-4x faster than npm/yarn
- Built-in test runner
- Native TypeScript support
- Better for AI-driven development (simpler commands)

**Migration**: Updated `package.json` scripts to use `bun run`

---

### Decision 5: TypeScript Everywhere

**Decision**: Use TypeScript for all code
**Date**: 2025-01-08
**Rationale**:
- Type safety prevents bugs
- Better IDE support
- Easier for AI to generate correct code
- Self-documenting code

**Configuration**: `tsconfig.json` with strict mode enabled

---

## 3. Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Animations**: Framer Motion
- **Icons**: Lucide React

### Backend (API Routes)
- **Runtime**: Bun
- **Framework**: Next.js API Routes
- **Language**: TypeScript

### Database (Configurable)
- **Current**: Supabase PostgreSQL (managed)
- **Alternative**: Self-hosted PostgreSQL
- **Adapter**: `lib/adapters/database.adapter.ts`

### Storage (Configurable)
- **Current**: Vercel Blob
- **Alternative**: Supabase Storage, AWS S3, MinIO
- **Adapter**: `lib/adapters/storage.adapter.ts`

### Authentication (Configurable)
- **Current**: Supabase Auth
- **Alternative**: Custom JWT, NextAuth.js
- **Adapter**: `lib/adapters/auth.adapter.ts`

### Deployment
- **Current**: Vercel (frontend + API routes)
- **Alternative**: Self-hosted (Docker + Nginx)
- **Guide**: `CLOUD_MIGRATION_GUIDE.md`

---

## 4. Domain Structure

### Movies Domain

**Location**: `lib/domains/movies/`

**Responsibilities**:
- Movie catalog management
- Movie details (cast, crew, synopsis)
- Movie ratings and reviews
- Movie recommendations

**Key Files**:
- `movies.types.ts` - Type definitions
- `movies.service.ts` - Business logic
- `movies.repository.ts` - Database operations
- `index.ts` - Public API

**Usage**:
```typescript
import { getMoviesService } from '@/lib/domains/movies'

const service = getMoviesService()
const result = await service.getMovieById('123')
```

---

### Pulse Domain (Social)

**Location**: `lib/domains/pulse/`

**Responsibilities**:
- Social posts (Pulse)
- Comments and likes
- User follows
- Activity feed

**Status**: To be implemented (structure created)

---

### Talent Domain

**Location**: `lib/domains/talent/`

**Responsibilities**:
- Talent profiles
- Casting calls
- Applications
- Portfolio management

**Status**: To be implemented (structure created)

---

### Users Domain

**Location**: `lib/domains/users/`

**Responsibilities**:
- User authentication
- User profiles
- User preferences

**Status**: To be implemented (structure created)

---

### Search Domain

**Location**: `lib/domains/search/`

**Responsibilities**:
- Full-text search
- Search filters
- Search suggestions

**Status**: To be implemented (structure created)

---

### Awards Domain

**Location**: `lib/domains/awards/`

**Responsibilities**:
- Award ceremonies
- Nominations
- Winners
- Predictions

**Status**: To be implemented (structure created)

---

## 5. Key Features

### ✅ Implemented Features

1. **Navigation System**
   - Top navigation with active states
   - Mobile menu with bento grid layout
   - Search overlay
   - Profile dropdown

2. **Movie Discovery**
   - Movie listings
   - Movie details
   - Genre filtering
   - Search functionality

3. **Social Features (Pulse)**
   - Post creation
   - Comments
   - Likes
   - User feed

4. **Talent Hub**
   - Talent profiles
   - Casting calls
   - Application system
   - Portfolio showcase

5. **Awards Section**
   - Award ceremonies
   - Nominations
   - Winners

6. **UI Components**
   - Responsive design
   - Dark mode
   - Animations (Framer Motion)
   - shadcn/ui components

---

### 🚧 In Progress Features

1. **Backend Integration**
   - Currently using mock data
   - Need to implement real API routes
   - Need to connect to database

2. **Authentication**
   - Login/signup flows designed
   - Need to implement auth adapter

3. **File Uploads**
   - Upload route exists (`app/api/upload/route.ts`)
   - Need to integrate with storage adapter

---

## 6. Removed Features

### Cricket Features (Removed 2025-01-08)

**Why Removed**:
- Out of scope for current product vision
- Focus on movies and entertainment only
- Simplify codebase

**What Was Removed**:
- `app/cricket/` directory (all cricket pages)
- `components/cricket/` directory (all cricket components)
- `public/cricket/` directory (all cricket images)
- Cricket navigation links
- Cricket search results
- Cricket references in documentation

**Impact**:
- Cleaner codebase
- Faster development
- Clearer product focus

---

### Go Backend (Removed 2025-01-08)

**Why Removed**:
- Two languages (Go + TypeScript) = more complexity
- Harder for AI to manage
- TypeScript everywhere is simpler

**What Was Removed**:
- Entire `backend/` directory
- Go modules and dependencies
- Go API routes

**Replacement**:
- Next.js API routes (TypeScript)
- Domain-driven structure in `lib/domains/`

---

## 7. How to Add New Features

### Step-by-Step Process

#### 1. Plan the Feature

**Questions to Answer**:
- What domain does this belong to?
- What data do we need to store?
- What API endpoints do we need?
- What UI components do we need?

**Create a Spec Document**:
```markdown
# Feature: Movie Watchlist

## Domain
Movies

## Database Schema
- watchlist table (user_id, movie_id, added_at)

## API Endpoints
- POST /api/watchlist (add movie)
- DELETE /api/watchlist/:id (remove movie)
- GET /api/watchlist (get user's watchlist)

## UI Components
- WatchlistButton (add/remove)
- WatchlistPage (list view)
```

---

#### 2. Implement Backend

**A. Add Types** (`lib/domains/movies/movies.types.ts`):
```typescript
export interface WatchlistItem {
  id: string
  userId: string
  movieId: string
  addedAt: Date
}
```

**B. Add Repository Method** (`lib/domains/movies/movies.repository.ts`):
```typescript
async addToWatchlist(userId: string, movieId: string): Promise<void> {
  await this.db.create('watchlist', {
    userId,
    movieId,
    addedAt: new Date(),
  })
}
```

**C. Add Service Method** (`lib/domains/movies/movies.service.ts`):
```typescript
async addToWatchlist(userId: string, movieId: string): Promise<ServiceResult<boolean>> {
  try {
    // Check if movie exists
    const movie = await this.repository.findById(movieId)
    if (!movie) {
      return { success: false, error: { code: 'MOVIE_NOT_FOUND', message: 'Movie not found' } }
    }

    // Add to watchlist
    await this.repository.addToWatchlist(userId, movieId)

    return { success: true, data: true }
  } catch (error) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to add to watchlist' } }
  }
}
```

**D. Create API Route** (`app/api/watchlist/route.ts`):
```typescript
import { getMoviesService } from '@/lib/domains/movies'

export async function POST(req: Request) {
  const { movieId } = await req.json()
  const userId = 'current-user-id' // Get from session

  const service = getMoviesService()
  const result = await service.addToWatchlist(userId, movieId)

  if (!result.success) {
    return Response.json({ error: result.error }, { status: 400 })
  }

  return Response.json({ success: true })
}
```

---

#### 3. Implement Frontend

**A. Create Component** (`components/movies/watchlist-button.tsx`):
```typescript
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function WatchlistButton({ movieId }: { movieId: string }) {
  const [isInWatchlist, setIsInWatchlist] = useState(false)

  const handleClick = async () => {
    const response = await fetch('/api/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ movieId }),
    })

    if (response.ok) {
      setIsInWatchlist(true)
    }
  }

  return (
    <Button onClick={handleClick}>
      {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
    </Button>
  )
}
```

---

#### 4. Test the Feature

**A. Manual Testing**:
1. Run `bun run dev`
2. Navigate to movie page
3. Click "Add to Watchlist"
4. Verify it appears in watchlist

**B. Automated Testing** (future):
```typescript
// tests/watchlist.test.ts
import { getMoviesService } from '@/lib/domains/movies'

test('should add movie to watchlist', async () => {
  const service = getMoviesService()
  const result = await service.addToWatchlist('user-123', 'movie-456')
  
  expect(result.success).toBe(true)
})
```

---

#### 5. Document the Feature

Update this document with:
- Feature description
- API endpoints
- Usage examples

---

## 8. Common Tasks

### Task 1: Add a New API Route

```bash
# 1. Create route file
touch app/api/my-route/route.ts

# 2. Implement handler
# See example in section 7

# 3. Test
curl http://localhost:3000/api/my-route
```

---

### Task 2: Add a New UI Component

```bash
# 1. Create component file
touch components/my-component.tsx

# 2. Implement component
# Use shadcn/ui components as building blocks

# 3. Import and use
# In your page: import { MyComponent } from '@/components/my-component'
```

---

### Task 3: Update Database Schema

```bash
# 1. Update types in domain
# Edit lib/domains/[domain]/types.ts

# 2. Update repository
# Edit lib/domains/[domain]/repository.ts

# 3. Run migration (if using Prisma)
# bun prisma migrate dev

# 4. Update seed data (if needed)
```

---

### Task 4: Deploy to Production

```bash
# If using Vercel:
git push origin main  # Auto-deploys

# If self-hosted:
docker-compose up -d --build
```

---

## 9. Troubleshooting

### Problem: "Module not found" errors

**Cause**: TypeScript path aliases not configured
**Solution**:
1. Check `tsconfig.json` has correct paths
2. Restart TypeScript server in IDE
3. Run `bun install` to refresh dependencies

---

### Problem: "Port 3000 already in use"

**Cause**: Another process is using port 3000
**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
bun run dev -- -p 3001
```

---

### Problem: Database connection errors

**Cause**: Database not running or wrong credentials
**Solution**:
1. Check `.env` file has correct `DATABASE_URL`
2. Verify database is running
3. Test connection: `psql $DATABASE_URL`

---

### Problem: Build fails with TypeScript errors

**Cause**: Type mismatches or missing types
**Solution**:
1. Run `bun run type-check` to see all errors
2. Fix type errors one by one
3. Use `// @ts-ignore` as last resort (not recommended)

---

## 10. Future Roadmap

### Phase 1: MVP (Current)
- ✅ Remove cricket features
- ✅ Remove Go backend
- ✅ Set up Bun runtime
- ✅ Implement cloud-agnostic architecture
- ✅ Create domain structure
- 🚧 Implement backend API routes
- 🚧 Connect to database
- 🚧 Implement authentication

### Phase 2: Core Features (Next 3 months)
- Implement all movie features
- Implement Pulse (social) features
- Implement Talent Hub features
- Add search functionality
- Add awards tracking

### Phase 3: Advanced Features (3-6 months)
- Critics profiles
- Prediction contests
- Recommendation engine
- Real-time notifications
- Mobile app (React Native)

### Phase 4: Scale (6-12 months)
- Migrate to microservices (if needed)
- Implement caching (Redis)
- Add CDN for media
- Optimize database queries
- Implement analytics

---

## 📝 Notes for AI Agents

### When Making Changes:

1. **Always read this document first**
2. **Follow the domain structure** - don't create files outside domains
3. **Use adapters** - never import Supabase/Vercel directly
4. **Write types first** - define interfaces before implementation
5. **Test your changes** - run `bun run dev` and verify
6. **Update this document** - add new decisions and features

### When Stuck:

1. **Check existing code** - look for similar features
2. **Read domain README** - `lib/domains/README.md`
3. **Check guides** - `BUN_SETUP_GUIDE.md`, `CLOUD_MIGRATION_GUIDE.md`, etc.
4. **Ask for clarification** - don't guess!

---

**Last Updated**: 2025-01-08
**Version**: 1.0.0
**Maintained By**: AI Agents + Human Founder

