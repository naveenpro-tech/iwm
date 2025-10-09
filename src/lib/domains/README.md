# 📁 Domains Directory - Domain-Driven Design

## What is This? (Explain Like I'm 5)

Imagine you're organizing your toys:
- **Bad way**: Throw everything in one big box (messy, hard to find things)
- **Good way**: Separate boxes for different types (cars, dolls, blocks, etc.)

This `domains/` directory is like having separate boxes for different parts of your app!

---

## Why Domain-Driven Design?

### The Problem with "Spaghetti Code"

**Before (Spaghetti Code):**
```
lib/
  utils.ts          ← Movie stuff mixed with user stuff
  helpers.ts        ← Pulse stuff mixed with talent stuff
  api.ts            ← Everything mixed together
  types.ts          ← All types in one giant file
```

**Problems:**
- Hard to find things
- Changes break unrelated features
- Can't extract features into microservices
- New developers get confused

**After (Domain-Driven Design):**
```
lib/
  domains/
    movies/         ← Everything about movies
    pulse/          ← Everything about social features
    talent/         ← Everything about talent marketplace
    users/          ← Everything about users
```

**Benefits:**
- ✅ Easy to find things
- ✅ Changes are isolated
- ✅ Can extract into microservices later
- ✅ New developers understand quickly

---

## Directory Structure

Each domain follows the same pattern:

```
domain-name/
  ├── index.ts              ← Public API (what others can use)
  ├── types.ts              ← TypeScript types and interfaces
  ├── service.ts            ← Business logic
  ├── repository.ts         ← Database operations
  ├── validators.ts         ← Input validation (optional)
  ├── constants.ts          ← Domain constants (optional)
  └── README.md             ← Domain documentation (optional)
```

### File Responsibilities

#### `index.ts` - Public API
**What it does**: Exports everything the domain wants to share
**Who uses it**: Other parts of the app
**Example**:
```typescript
export * from './types'
export { MoviesService } from './service'
```

#### `types.ts` - Type Definitions
**What it does**: Defines all TypeScript types for the domain
**Who uses it**: Everyone (types are shared everywhere)
**Example**:
```typescript
export interface Movie {
  id: string
  title: string
  releaseDate: Date
}
```

#### `service.ts` - Business Logic
**What it does**: Contains all business rules and logic
**Who uses it**: API routes, background jobs
**Example**:
```typescript
export class MoviesService {
  async getMovie(id: string) {
    // Business logic here
  }
}
```

#### `repository.ts` - Database Operations
**What it does**: Handles all database queries
**Who uses it**: Only the service layer
**Example**:
```typescript
export class MoviesRepository {
  async findById(id: string) {
    // Database query here
  }
}
```

---

## Current Domains

### 1. Movies Domain (`movies/`)

**Responsibilities:**
- Movie catalog management
- Movie details (cast, crew, synopsis)
- Movie ratings and reviews
- Movie recommendations
- Box office data

**Key Files:**
- `movies.types.ts` - Movie, Genre, CastMember, etc.
- `movies.service.ts` - Business logic for movies
- `movies.repository.ts` - Database queries for movies

**Usage:**
```typescript
import { getMoviesService } from '@/lib/domains/movies'

const service = getMoviesService()
const movie = await service.getMovieById('123')
```

---

### 2. Pulse Domain (`pulse/`)

**Responsibilities:**
- Social posts (Pulse)
- Comments and likes
- User follows
- Activity feed
- Notifications

**Key Files:**
- `pulse.types.ts` - Pulse, Comment, Like, etc.
- `pulse.service.ts` - Business logic for social features
- `pulse.repository.ts` - Database queries for social data

**Usage:**
```typescript
import { getPulseService } from '@/lib/domains/pulse'

const service = getPulseService()
const feed = await service.getUserFeed(userId)
```

---

### 3. Talent Domain (`talent/`)

**Responsibilities:**
- Talent profiles
- Casting calls
- Applications
- Portfolio management
- Skills and experience

**Key Files:**
- `talent.types.ts` - TalentProfile, CastingCall, Application, etc.
- `talent.service.ts` - Business logic for talent marketplace
- `talent.repository.ts` - Database queries for talent data

**Usage:**
```typescript
import { getTalentService } from '@/lib/domains/talent'

const service = getTalentService()
const profile = await service.getProfile(userId)
```

---

### 4. Users Domain (`users/`)

**Responsibilities:**
- User authentication
- User profiles
- User preferences
- Session management
- Password reset

**Key Files:**
- `users.types.ts` - User, Session, Preferences, etc.
- `users.service.ts` - Business logic for users
- `users.repository.ts` - Database queries for users

**Usage:**
```typescript
import { getUsersService } from '@/lib/domains/users'

const service = getUsersService()
const user = await service.getUserById(userId)
```

---

### 5. Search Domain (`search/`)

**Responsibilities:**
- Full-text search across all content
- Search filters
- Search suggestions
- Trending searches
- Search analytics

**Key Files:**
- `search.types.ts` - SearchQuery, SearchResult, etc.
- `search.service.ts` - Business logic for search
- `search.repository.ts` - Search engine queries

**Usage:**
```typescript
import { getSearchService } from '@/lib/domains/search'

const service = getSearchService()
const results = await service.search('inception')
```

---

### 6. Awards Domain (`awards/`)

**Responsibilities:**
- Award ceremonies (Oscars, BAFTAs, etc.)
- Award categories
- Nominations
- Winners
- Award predictions

**Key Files:**
- `awards.types.ts` - Award, Nomination, Winner, etc.
- `awards.service.ts` - Business logic for awards
- `awards.repository.ts` - Database queries for awards

**Usage:**
```typescript
import { getAwardsService } from '@/lib/domains/awards'

const service = getAwardsService()
const nominations = await service.getNominations('oscars-2024')
```

---

## How to Add a New Domain

### Step 1: Create Directory Structure

```bash
mkdir -p lib/domains/new-domain
cd lib/domains/new-domain
touch index.ts types.ts service.ts repository.ts
```

### Step 2: Define Types (`types.ts`)

```typescript
// Define your domain entities
export interface MyEntity {
  id: string
  name: string
  createdAt: Date
}

// Define DTOs (Data Transfer Objects)
export interface CreateMyEntityDTO {
  name: string
}

// Define service results
export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: Error
}
```

### Step 3: Create Repository (`repository.ts`)

```typescript
import type { DatabaseAdapter } from '@/lib/adapters/database.adapter'
import type { MyEntity } from './types'

export class MyRepository {
  constructor(private db: DatabaseAdapter) {}

  async findById(id: string): Promise<MyEntity | null> {
    const result = await this.db.findOne<MyEntity>('my_table', id)
    return result.data
  }

  // Add more database methods...
}
```

### Step 4: Create Service (`service.ts`)

```typescript
import { MyRepository } from './repository'
import { createDatabaseAdapter } from '@/lib/adapters/database.adapter'
import type { ServiceResult, MyEntity } from './types'

export class MyService {
  private repository: MyRepository

  constructor() {
    const db = createDatabaseAdapter()
    this.repository = new MyRepository(db)
  }

  async getById(id: string): Promise<ServiceResult<MyEntity>> {
    try {
      const entity = await this.repository.findById(id)
      
      if (!entity) {
        return {
          success: false,
          error: new Error('Not found'),
        }
      }

      return {
        success: true,
        data: entity,
      }
    } catch (error) {
      return {
        success: false,
        error: error as Error,
      }
    }
  }
}

// Singleton instance
let instance: MyService | null = null

export function getMyService(): MyService {
  if (!instance) {
    instance = new MyService()
  }
  return instance
}
```

### Step 5: Create Public API (`index.ts`)

```typescript
export * from './types'
export { MyService, getMyService } from './service'
export { MyRepository } from './repository'
```

### Step 6: Use in API Routes

```typescript
// app/api/my-domain/[id]/route.ts
import { getMyService } from '@/lib/domains/my-domain'

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const service = getMyService()
  const result = await service.getById(params.id)

  if (!result.success) {
    return Response.json({ error: result.error?.message }, { status: 404 })
  }

  return Response.json(result.data)
}
```

---

## Best Practices

### 1. Keep Domains Independent

❌ **Bad**: Domains directly depend on each other
```typescript
// In movies/service.ts
import { getPulseService } from '../pulse'  // ❌ Direct dependency
```

✅ **Good**: Use events or shared services
```typescript
// In movies/service.ts
import { publishEvent } from '@/lib/events'

await publishEvent('movie.created', { movieId })
```

### 2. Use Adapters for External Dependencies

❌ **Bad**: Direct database calls
```typescript
import { supabase } from '@/lib/supabase'  // ❌ Vendor lock-in
```

✅ **Good**: Use adapters
```typescript
import { createDatabaseAdapter } from '@/lib/adapters/database.adapter'
const db = createDatabaseAdapter()  // ✅ Can switch databases
```

### 3. Keep Business Logic in Services

❌ **Bad**: Business logic in API routes
```typescript
// app/api/movies/route.ts
export async function POST(req: Request) {
  const data = await req.json()
  
  // ❌ Business logic in API route
  if (data.rating < 1 || data.rating > 10) {
    return Response.json({ error: 'Invalid rating' }, { status: 400 })
  }
  
  await db.create('movies', data)
}
```

✅ **Good**: Business logic in service
```typescript
// lib/domains/movies/service.ts
async rateMovie(data: RatingDTO) {
  // ✅ Business logic in service
  if (data.rating < 1 || data.rating > 10) {
    return { success: false, error: 'Invalid rating' }
  }
  
  await this.repository.createRating(data)
}
```

---

## Migration to Microservices

When you're ready to extract a domain into a microservice:

1. **Copy the domain directory** to a new repository
2. **Add API endpoints** (Express/Fastify)
3. **Update the adapter** in the main app to call the microservice
4. **Deploy the microservice**
5. **Switch traffic** gradually
6. **Remove the domain** from the main app

**Example:**
```typescript
// Before (monolith)
import { getMoviesService } from '@/lib/domains/movies'
const service = getMoviesService()

// After (microservice)
import { getMoviesService } from '@/lib/adapters/movies-service-client'
const service = getMoviesService()  // Now calls HTTP API
```

The rest of your code doesn't change!

---

## Questions?

- **Q: Should I create a new domain for every feature?**
  - A: Only if it's a major feature with its own data and logic. Small features can live in existing domains.

- **Q: Can domains share types?**
  - A: Yes! Put shared types in `lib/types/` or create a `shared/` domain.

- **Q: What if a domain needs data from another domain?**
  - A: Use events, shared services, or API calls. Avoid direct dependencies.

---

**Last Updated**: 2025-01-08

