/**
 * Database Seed Script
 * 
 * Populates the database with sample data including:
 * - Telugu and English movies
 * - Actors, directors, crew
 * - Genres
 * - Sample users
 * 
 * Usage: bun run scripts/seed-database.ts
 */

import { supabaseAdmin } from '@/lib/supabase/client'

// Seed data for genres (already in schema, but let's verify)
const GENRES = [
  { name: 'Action', slug: 'action', tmdb_id: 28 },
  { name: 'Adventure', slug: 'adventure', tmdb_id: 12 },
  { name: 'Animation', slug: 'animation', tmdb_id: 16 },
  { name: 'Comedy', slug: 'comedy', tmdb_id: 35 },
  { name: 'Crime', slug: 'crime', tmdb_id: 80 },
  { name: 'Documentary', slug: 'documentary', tmdb_id: 99 },
  { name: 'Drama', slug: 'drama', tmdb_id: 18 },
  { name: 'Family', slug: 'family', tmdb_id: 10751 },
  { name: 'Fantasy', slug: 'fantasy', tmdb_id: 14 },
  { name: 'History', slug: 'history', tmdb_id: 36 },
  { name: 'Horror', slug: 'horror', tmdb_id: 27 },
  { name: 'Music', slug: 'music', tmdb_id: 10402 },
  { name: 'Mystery', slug: 'mystery', tmdb_id: 9648 },
  { name: 'Romance', slug: 'romance', tmdb_id: 10749 },
  { name: 'Science Fiction', slug: 'science-fiction', tmdb_id: 878 },
  { name: 'Thriller', slug: 'thriller', tmdb_id: 53 },
  { name: 'War', slug: 'war', tmdb_id: 10752 },
  { name: 'Western', slug: 'western', tmdb_id: 37 },
]

// Telugu Cinema People
const TELUGU_PEOPLE = [
  {
    name: 'Mahesh Babu',
    biography: 'Indian actor, producer, media personality, and philanthropist who works in Telugu cinema.',
    birth_date: '1975-08-09',
    place_of_birth: 'Chennai, Tamil Nadu, India',
    known_for_department: 'Acting',
    gender: 'Male',
    popularity: 95.5,
  },
  {
    name: 'Prabhas',
    biography: 'Indian actor who works predominantly in Telugu cinema.',
    birth_date: '1979-10-23',
    place_of_birth: 'Chennai, Tamil Nadu, India',
    known_for_department: 'Acting',
    gender: 'Male',
    popularity: 98.2,
  },
  {
    name: 'Allu Arjun',
    biography: 'Indian actor who works in Telugu cinema. Known for his dancing abilities.',
    birth_date: '1982-04-08',
    place_of_birth: 'Chennai, Tamil Nadu, India',
    known_for_department: 'Acting',
    gender: 'Male',
    popularity: 96.8,
  },
  {
    name: 'S. S. Rajamouli',
    biography: 'Indian film director and screenwriter who works primarily in Telugu cinema.',
    birth_date: '1973-10-10',
    place_of_birth: 'Raichur, Karnataka, India',
    known_for_department: 'Directing',
    gender: 'Male',
    popularity: 92.5,
  },
  {
    name: 'Samantha Ruth Prabhu',
    biography: 'Indian actress who works predominantly in Telugu and Tamil films.',
    birth_date: '1987-04-28',
    place_of_birth: 'Chennai, Tamil Nadu, India',
    known_for_department: 'Acting',
    gender: 'Female',
    popularity: 94.3,
  },
  {
    name: 'Rashmika Mandanna',
    biography: 'Indian actress who works predominantly in Telugu and Kannada films.',
    birth_date: '1996-04-05',
    place_of_birth: 'Virajpet, Karnataka, India',
    known_for_department: 'Acting',
    gender: 'Female',
    popularity: 93.7,
  },
]

// Hollywood People
const HOLLYWOOD_PEOPLE = [
  {
    name: 'Leonardo DiCaprio',
    biography: 'American actor and film producer.',
    birth_date: '1974-11-11',
    place_of_birth: 'Los Angeles, California, USA',
    known_for_department: 'Acting',
    gender: 'Male',
    popularity: 97.5,
  },
  {
    name: 'Christopher Nolan',
    biography: 'British-American film director, producer, and screenwriter.',
    birth_date: '1970-07-30',
    place_of_birth: 'London, England, UK',
    known_for_department: 'Directing',
    gender: 'Male',
    popularity: 96.2,
  },
  {
    name: 'Scarlett Johansson',
    biography: 'American actress and singer.',
    birth_date: '1984-11-22',
    place_of_birth: 'New York City, New York, USA',
    known_for_department: 'Acting',
    gender: 'Female',
    popularity: 95.8,
  },
]

// Telugu Movies
const TELUGU_MOVIES = [
  {
    title: 'RRR',
    original_title: 'RRR',
    tagline: 'Rise Roar Revolt',
    overview: 'A fictional story about two legendary revolutionaries and their journey away from home before they started fighting for their country in the 1920s.',
    release_date: '2022-03-25',
    runtime: 187,
    status: 'released',
    budget: 5500000000, // 550 crores INR
    revenue: 13000000000, // 1300 crores INR
    original_language: 'te',
    popularity: 98.5,
    vote_average: 8.2,
    vote_count: 15420,
    genres: ['Action', 'Drama', 'History'],
    director: 'S. S. Rajamouli',
    cast: [
      { actor: 'Prabhas', character: 'Alluri Sitarama Raju', order: 1 },
      { actor: 'Allu Arjun', character: 'Komaram Bheem', order: 2 },
    ],
  },
  {
    title: 'Pushpa: The Rise',
    original_title: 'Pushpa: The Rise - Part 1',
    tagline: 'The Rise of a Coolie',
    overview: 'A labourer named Pushpa makes enemies as he rises in the world of red sandalwood smuggling.',
    release_date: '2021-12-17',
    runtime: 179,
    status: 'released',
    budget: 2500000000,
    revenue: 3500000000,
    original_language: 'te',
    popularity: 96.3,
    vote_average: 7.8,
    vote_count: 12350,
    genres: ['Action', 'Crime', 'Drama'],
    director: 'Sukumar',
    cast: [
      { actor: 'Allu Arjun', character: 'Pushpa Raj', order: 1 },
      { actor: 'Rashmika Mandanna', character: 'Srivalli', order: 2 },
    ],
  },
  {
    title: 'Sarkaru Vaari Paata',
    original_title: 'Sarkaru Vaari Paata',
    tagline: 'Government Property',
    overview: 'A finance executive who cant stop his clients from going bankrupt is forced to take action when a corrupt businessman tries to cheat him.',
    release_date: '2022-05-12',
    runtime: 162,
    status: 'released',
    budget: 1200000000,
    revenue: 2000000000,
    original_language: 'te',
    popularity: 89.5,
    vote_average: 7.2,
    vote_count: 8540,
    genres: ['Action', 'Drama', 'Thriller'],
    director: 'Parasuram Petla',
    cast: [
      { actor: 'Mahesh Babu', character: 'Mahesh', order: 1 },
    ],
  },
]

// English Movies
const ENGLISH_MOVIES = [
  {
    title: 'Inception',
    original_title: 'Inception',
    tagline: 'Your mind is the scene of the crime',
    overview: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    release_date: '2010-07-16',
    runtime: 148,
    status: 'released',
    budget: 160000000,
    revenue: 836800000,
    original_language: 'en',
    popularity: 97.8,
    vote_average: 8.8,
    vote_count: 35420,
    genres: ['Action', 'Science Fiction', 'Thriller'],
    director: 'Christopher Nolan',
    cast: [
      { actor: 'Leonardo DiCaprio', character: 'Dom Cobb', order: 1 },
    ],
  },
  {
    title: 'The Dark Knight',
    original_title: 'The Dark Knight',
    tagline: 'Why So Serious?',
    overview: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.',
    release_date: '2008-07-18',
    runtime: 152,
    status: 'released',
    budget: 185000000,
    revenue: 1004558444,
    original_language: 'en',
    popularity: 98.2,
    vote_average: 9.0,
    vote_count: 42350,
    genres: ['Action', 'Crime', 'Drama', 'Thriller'],
    director: 'Christopher Nolan',
    cast: [],
  },
]

async function seedDatabase() {
  if (!supabaseAdmin) {
    console.error('❌ Supabase admin client not configured')
    process.exit(1)
  }

  console.log('🌱 Starting database seeding...\n')

  // 1. Seed People
  console.log('👥 Seeding people...')
  const allPeople = [...TELUGU_PEOPLE, ...HOLLYWOOD_PEOPLE]
  const peopleMap = new Map<string, string>() // name -> id

  for (const person of allPeople) {
    const { data, error } = await supabaseAdmin
      .from('people')
      .insert(person)
      .select()
      .single()

    if (error) {
      console.error(`   ❌ Error inserting ${person.name}:`, error.message)
    } else {
      peopleMap.set(person.name, data.id)
      console.log(`   ✅ Added: ${person.name}`)
    }
  }

  // 2. Get genre IDs
  console.log('\n🎭 Fetching genres...')
  const { data: genres, error: genresError } = await supabaseAdmin
    .from('genres')
    .select('id, name')

  if (genresError) {
    console.error('   ❌ Error fetching genres:', genresError)
    return
  }

  const genreMap = new Map(genres?.map(g => [g.name, g.id]) || [])
  console.log(`   ✅ Found ${genreMap.size} genres`)

  // 3. Seed Movies
  console.log('\n🎬 Seeding movies...')
  const allMovies = [...TELUGU_MOVIES, ...ENGLISH_MOVIES]

  for (const movie of allMovies) {
    const { genres: movieGenres, director, cast, ...movieData } = movie

    // Insert movie
    const { data: insertedMovie, error: movieError } = await supabaseAdmin
      .from('movies')
      .insert(movieData)
      .select()
      .single()

    if (movieError) {
      console.error(`   ❌ Error inserting ${movie.title}:`, movieError.message)
      continue
    }

    console.log(`   ✅ Added movie: ${movie.title}`)

    // Link genres
    for (const genreName of movieGenres) {
      const genreId = genreMap.get(genreName)
      if (genreId) {
        await supabaseAdmin
          .from('movie_genres')
          .insert({ movie_id: insertedMovie.id, genre_id: genreId })
      }
    }

    // Add director as crew
    const directorId = peopleMap.get(director)
    if (directorId) {
      await supabaseAdmin
        .from('crew_members')
        .insert({
          movie_id: insertedMovie.id,
          person_id: directorId,
          department: 'Directing',
          job: 'Director',
        })
    }

    // Add cast
    for (const castMember of cast) {
      const actorId = peopleMap.get(castMember.actor)
      if (actorId) {
        await supabaseAdmin
          .from('cast_members')
          .insert({
            movie_id: insertedMovie.id,
            person_id: actorId,
            character_name: castMember.character,
            cast_order: castMember.order,
          })
      }
    }
  }

  console.log('\n✅ Database seeding complete!')
  console.log(`\n📊 Summary:`)
  console.log(`   - People: ${allPeople.length}`)
  console.log(`   - Movies: ${allMovies.length}`)
  console.log(`   - Genres: ${genreMap.size}`)
}

// Seed additional data (users, talent profiles, industry profiles, casting calls)
async function seedAdditionalData() {
  if (!supabaseAdmin) {
    console.error('❌ Supabase admin client not configured')
    process.exit(1)
  }

  console.log('\n🌱 Seeding additional data...\n')

  // 1. Create sample users
  console.log('👤 Creating sample users...')
  const sampleUsers = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      username: 'john_director',
      full_name: 'John Smith',
      bio: 'Award-winning director with 15 years of experience in Telugu cinema',
      is_industry_professional: true,
      is_verified: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      username: 'sarah_producer',
      full_name: 'Sarah Johnson',
      bio: 'Independent film producer passionate about storytelling',
      is_industry_professional: true,
      is_verified: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000003',
      username: 'raj_actor',
      full_name: 'Raj Kumar',
      bio: 'Aspiring actor with theater background',
      is_industry_professional: false,
      is_verified: false,
    },
    {
      id: '00000000-0000-0000-0000-000000000004',
      username: 'priya_voice',
      full_name: 'Priya Sharma',
      bio: 'Professional voice actor - Telugu, Hindi, English',
      is_industry_professional: false,
      is_verified: true,
    },
  ]

  for (const user of sampleUsers) {
    const { error } = await supabaseAdmin
      .from('users')
      .upsert(user, { onConflict: 'id' })

    if (error) {
      console.error(`   ❌ Error creating user ${user.username}:`, error.message)
    } else {
      console.log(`   ✅ Created user: ${user.username}`)
    }
  }

  // 2. Create talent profiles
  console.log('\n🎭 Creating talent profiles...')
  const talentProfiles = [
    {
      user_id: '00000000-0000-0000-0000-000000000003',
      stage_name: 'Raj Kumar',
      bio: 'Trained theater actor with 5 years of experience. Specializing in dramatic roles.',
      experience_years: 5,
      height: 178,
      weight: 75,
      languages: ['Telugu', 'Hindi', 'English'],
      is_active: true,
    },
    {
      user_id: '00000000-0000-0000-0000-000000000004',
      stage_name: 'Priya Sharma',
      bio: 'Professional voice actor with home studio setup. Available for dubbing and narration.',
      experience_years: 8,
      languages: ['Telugu', 'Hindi', 'English', 'Tamil'],
      is_active: true,
    },
  ]

  for (const profile of talentProfiles) {
    const { error } = await supabaseAdmin
      .from('talent_profiles')
      .insert(profile)

    if (error) {
      console.error(`   ❌ Error creating talent profile:`, error.message)
    } else {
      console.log(`   ✅ Created talent profile: ${profile.stage_name}`)
    }
  }

  // 3. Create casting calls
  console.log('\n📢 Creating casting calls...')
  const castingCalls = [
    {
      posted_by: '00000000-0000-0000-0000-000000000001',
      project_title: 'Untitled Telugu Action Film',
      role_title: 'Lead Actor',
      role_type: 'actor',
      description: 'Looking for a male lead actor for an upcoming action thriller. Must be comfortable with action sequences.',
      requirements: ['Age 25-35', 'Athletic build', 'Telugu fluency', 'Action experience preferred'],
      compensation: 'Negotiable based on experience',
      location: 'Hyderabad, Telangana',
      application_deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      start_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'open',
    },
    {
      posted_by: '00000000-0000-0000-0000-000000000002',
      project_title: 'Family Drama - "Ghar"',
      role_title: 'Supporting Actress',
      role_type: 'actor',
      description: 'Seeking a talented actress for a supporting role in a family drama.',
      requirements: ['Age 30-45', 'Strong emotional range', 'Hindi/Telugu bilingual'],
      compensation: 'As per industry standards',
      location: 'Mumbai, Maharashtra',
      application_deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
      start_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'open',
    },
    {
      posted_by: '00000000-0000-0000-0000-000000000001',
      project_title: 'Documentary Series',
      role_title: 'Voice Over Artist',
      role_type: 'voice_actor',
      description: 'Need a professional voice over artist for a documentary series on Indian history.',
      requirements: ['Clear diction', 'Professional recording setup', 'English fluency'],
      compensation: 'Per episode payment',
      location: 'Remote',
      application_deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'open',
    },
  ]

  for (const call of castingCalls) {
    const { error } = await supabaseAdmin
      .from('casting_calls')
      .insert(call)

    if (error) {
      console.error(`   ❌ Error creating casting call:`, error.message)
    } else {
      console.log(`   ✅ Created casting call: ${call.role_title} for ${call.project_title}`)
    }
  }

  console.log('\n✅ Additional data seeding complete!')
}

// Run all seeding
async function runAllSeeding() {
  await seedDatabase()
  await seedAdditionalData()
}

runAllSeeding()
  .then(() => {
    console.log('\n🎉 All seeding complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Seeding failed:', error)
    process.exit(1)
  })

