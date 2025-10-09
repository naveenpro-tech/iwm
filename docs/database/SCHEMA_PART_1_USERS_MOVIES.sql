-- ============================================================================
-- SIDDU PLATFORM - DATABASE SCHEMA PART 1
-- Users, Authentication, and Movies Domain
-- ============================================================================
-- Created: January 8, 2025
-- Database: PostgreSQL 15+ (Supabase)
-- ============================================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For full-text search

-- ============================================================================
-- 1. USERS & AUTHENTICATION DOMAIN
-- ============================================================================

-- 1.1 Users Table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username VARCHAR(50) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  avatar_url TEXT,
  bio TEXT,
  location VARCHAR(255),
  website VARCHAR(255),
  is_verified BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  is_industry_professional BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.2 User Preferences
CREATE TABLE public.user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  theme VARCHAR(20) DEFAULT 'dark',
  language VARCHAR(10) DEFAULT 'en',
  email_notifications BOOLEAN DEFAULT TRUE,
  push_notifications BOOLEAN DEFAULT TRUE,
  show_adult_content BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 1.3 User Activity
CREATE TABLE public.user_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  activity_type VARCHAR(50) NOT NULL, -- 'view', 'rate', 'review', 'like', etc.
  entity_type VARCHAR(50) NOT NULL, -- 'movie', 'pulse', 'talent', etc.
  entity_id UUID NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_activity_user_id ON public.user_activity(user_id);
CREATE INDEX idx_user_activity_created_at ON public.user_activity(created_at DESC);

-- ============================================================================
-- 2. MOVIES DOMAIN
-- ============================================================================

-- 2.1 People (Actors, Directors, Crew)
CREATE TABLE public.people (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  biography TEXT,
  birth_date DATE,
  death_date DATE,
  place_of_birth VARCHAR(255),
  profile_path TEXT,
  known_for_department VARCHAR(100), -- 'Acting', 'Directing', 'Writing', etc.
  gender VARCHAR(20),
  popularity DECIMAL(10, 2) DEFAULT 0,
  tmdb_id INTEGER UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_people_name ON public.people USING gin(name gin_trgm_ops);
CREATE INDEX idx_people_tmdb_id ON public.people(tmdb_id);

-- 2.2 Genres
CREATE TABLE public.genres (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  tmdb_id INTEGER UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.3 Movies
CREATE TABLE public.movies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  original_title VARCHAR(500),
  tagline TEXT,
  overview TEXT,
  release_date DATE,
  runtime INTEGER, -- in minutes
  status VARCHAR(50) DEFAULT 'released', -- 'rumored', 'planned', 'in_production', 'post_production', 'released', 'canceled'
  budget BIGINT,
  revenue BIGINT,
  poster_path TEXT,
  backdrop_path TEXT,
  trailer_url TEXT,
  imdb_id VARCHAR(20),
  tmdb_id INTEGER UNIQUE,
  popularity DECIMAL(10, 2) DEFAULT 0,
  vote_average DECIMAL(3, 1) DEFAULT 0,
  vote_count INTEGER DEFAULT 0,
  original_language VARCHAR(10),
  adult BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_movies_title ON public.movies USING gin(title gin_trgm_ops);
CREATE INDEX idx_movies_release_date ON public.movies(release_date DESC);
CREATE INDEX idx_movies_popularity ON public.movies(popularity DESC);
CREATE INDEX idx_movies_tmdb_id ON public.movies(tmdb_id);

-- 2.4 Movie Genres (Many-to-Many)
CREATE TABLE public.movie_genres (
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES public.genres(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, genre_id)
);

CREATE INDEX idx_movie_genres_movie_id ON public.movie_genres(movie_id);
CREATE INDEX idx_movie_genres_genre_id ON public.movie_genres(genre_id);

-- 2.5 Cast Members
CREATE TABLE public.cast_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  person_id UUID NOT NULL REFERENCES public.people(id) ON DELETE CASCADE,
  character_name VARCHAR(255),
  cast_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_cast_members_movie_id ON public.cast_members(movie_id);
CREATE INDEX idx_cast_members_person_id ON public.cast_members(person_id);

-- 2.6 Crew Members
CREATE TABLE public.crew_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  person_id UUID NOT NULL REFERENCES public.people(id) ON DELETE CASCADE,
  department VARCHAR(100), -- 'Directing', 'Writing', 'Production', etc.
  job VARCHAR(100), -- 'Director', 'Screenplay', 'Producer', etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_crew_members_movie_id ON public.crew_members(movie_id);
CREATE INDEX idx_crew_members_person_id ON public.crew_members(person_id);

-- 2.7 Movie Ratings
CREATE TABLE public.movie_ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  rating DECIMAL(2, 1) NOT NULL CHECK (rating >= 0 AND rating <= 10),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(movie_id, user_id)
);

CREATE INDEX idx_movie_ratings_movie_id ON public.movie_ratings(movie_id);
CREATE INDEX idx_movie_ratings_user_id ON public.movie_ratings(user_id);

-- 2.8 Movie Reviews
CREATE TABLE public.movie_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  content TEXT NOT NULL,
  rating DECIMAL(2, 1) CHECK (rating >= 0 AND rating <= 10),
  is_spoiler BOOLEAN DEFAULT FALSE,
  is_verified_viewing BOOLEAN DEFAULT FALSE,
  likes_count INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'published', -- 'draft', 'published', 'flagged', 'removed'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_movie_reviews_movie_id ON public.movie_reviews(movie_id);
CREATE INDEX idx_movie_reviews_user_id ON public.movie_reviews(user_id);
CREATE INDEX idx_movie_reviews_created_at ON public.movie_reviews(created_at DESC);

-- 2.9 Review Likes
CREATE TABLE public.review_likes (
  review_id UUID NOT NULL REFERENCES public.movie_reviews(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (review_id, user_id)
);

-- 2.10 Watchlist
CREATE TABLE public.watchlist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  priority VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high'
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

CREATE INDEX idx_watchlist_user_id ON public.watchlist(user_id);

-- 2.11 Favorites
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

CREATE INDEX idx_favorites_user_id ON public.favorites(user_id);

-- 2.12 Collections
CREATE TABLE public.collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  cover_image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_collections_user_id ON public.collections(user_id);

-- 2.13 Collection Movies
CREATE TABLE public.collection_movies (
  collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  position INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (collection_id, movie_id)
);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_people_updated_at BEFORE UPDATE ON public.people
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_movies_updated_at BEFORE UPDATE ON public.movies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_movie_ratings_updated_at BEFORE UPDATE ON public.movie_ratings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_movie_reviews_updated_at BEFORE UPDATE ON public.movie_reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON public.collections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- END OF PART 1
-- ============================================================================
-- Next: Run SCHEMA_PART_2_SOCIAL_TALENT.sql
-- ============================================================================

