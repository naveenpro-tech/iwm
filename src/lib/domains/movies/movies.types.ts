/**
 * Movies Domain - Type Definitions
 * 
 * This file contains all TypeScript types and interfaces for the Movies domain.
 * 
 * WHY THIS EXISTS (ELI5):
 * Think of types as a blueprint for a house. Before building, you need to know:
 * - How many rooms?
 * - Where are the doors?
 * - How big is each room?
 * 
 * Types tell TypeScript (and AI) exactly what shape our data should have.
 * This prevents bugs and makes code easier to understand!
 */

// ============================================================================
// CORE ENTITIES
// ============================================================================

/**
 * Movie entity - represents a movie in the database
 */
export interface Movie {
  id: string
  title: string
  originalTitle?: string
  tagline?: string
  overview: string
  releaseDate: Date
  runtime: number // in minutes
  budget?: number
  revenue?: number
  status: MovieStatus
  posterUrl?: string
  backdropUrl?: string
  trailerUrl?: string
  imdbId?: string
  tmdbId?: number
  createdAt: Date
  updatedAt: Date
}

/**
 * Movie status enum
 */
export enum MovieStatus {
  RUMORED = 'rumored',
  PLANNED = 'planned',
  IN_PRODUCTION = 'in_production',
  POST_PRODUCTION = 'post_production',
  RELEASED = 'released',
  CANCELED = 'canceled',
}

/**
 * Genre entity
 */
export interface Genre {
  id: string
  name: string
  slug: string
  description?: string
}

/**
 * Movie-Genre relationship
 */
export interface MovieGenre {
  movieId: string
  genreId: string
}

/**
 * Cast member
 */
export interface CastMember {
  id: string
  movieId: string
  personId: string
  character: string
  order: number // billing order
  person?: Person
}

/**
 * Crew member
 */
export interface CrewMember {
  id: string
  movieId: string
  personId: string
  job: string
  department: string
  person?: Person
}

/**
 * Person (actor, director, etc.)
 */
export interface Person {
  id: string
  name: string
  biography?: string
  birthday?: Date
  deathday?: Date
  placeOfBirth?: string
  profileUrl?: string
  imdbId?: string
  tmdbId?: number
}

/**
 * Movie rating
 */
export interface MovieRating {
  id: string
  movieId: string
  userId: string
  rating: number // 1-10
  createdAt: Date
  updatedAt: Date
}

/**
 * Movie review
 */
export interface MovieReview {
  id: string
  movieId: string
  userId: string
  title?: string
  content: string
  rating: number
  spoilers: boolean
  helpful: number // count of helpful votes
  createdAt: Date
  updatedAt: Date
}

// ============================================================================
// DATA TRANSFER OBJECTS (DTOs)
// ============================================================================

/**
 * DTO for creating a new movie
 */
export interface CreateMovieDTO {
  title: string
  originalTitle?: string
  tagline?: string
  overview: string
  releaseDate: Date
  runtime: number
  budget?: number
  revenue?: number
  status: MovieStatus
  posterUrl?: string
  backdropUrl?: string
  trailerUrl?: string
  genreIds?: string[]
}

/**
 * DTO for updating a movie
 */
export interface UpdateMovieDTO {
  title?: string
  originalTitle?: string
  tagline?: string
  overview?: string
  releaseDate?: Date
  runtime?: number
  budget?: number
  revenue?: number
  status?: MovieStatus
  posterUrl?: string
  backdropUrl?: string
  trailerUrl?: string
}

/**
 * DTO for creating a movie rating
 */
export interface CreateRatingDTO {
  movieId: string
  rating: number
}

/**
 * DTO for creating a movie review
 */
export interface CreateReviewDTO {
  movieId: string
  title?: string
  content: string
  rating: number
  spoilers: boolean
}

// ============================================================================
// QUERY PARAMETERS
// ============================================================================

/**
 * Query parameters for listing movies
 */
export interface ListMoviesQuery {
  page?: number
  limit?: number
  sortBy?: 'title' | 'releaseDate' | 'rating' | 'popularity'
  sortOrder?: 'asc' | 'desc'
  genreId?: string
  year?: number
  status?: MovieStatus
  search?: string
}

/**
 * Query parameters for movie recommendations
 */
export interface RecommendationsQuery {
  movieId?: string
  userId?: string
  limit?: number
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

/**
 * Movie with additional computed fields
 */
export interface MovieWithDetails extends Movie {
  genres: Genre[]
  cast: CastMember[]
  crew: CrewMember[]
  averageRating?: number
  ratingCount?: number
  reviewCount?: number
  userRating?: number // Current user's rating
  userReview?: MovieReview // Current user's review
}

/**
 * Movie statistics
 */
export interface MovieStats {
  movieId: string
  averageRating: number
  ratingCount: number
  reviewCount: number
  viewCount: number
  watchlistCount: number
  favoriteCount: number
}

// ============================================================================
// SERVICE RESULT TYPES
// ============================================================================

/**
 * Generic service result
 */
export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
}

/**
 * Validation error
 */
export interface ValidationError {
  field: string
  message: string
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Movie-related constants
 */
export const MOVIE_CONSTANTS = {
  MIN_RATING: 1,
  MAX_RATING: 10,
  MIN_RUNTIME: 1,
  MAX_RUNTIME: 600, // 10 hours
  MIN_REVIEW_LENGTH: 10,
  MAX_REVIEW_LENGTH: 5000,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const

/**
 * Movie genres (standard list)
 */
export const STANDARD_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Family',
  'Fantasy',
  'History',
  'Horror',
  'Music',
  'Mystery',
  'Romance',
  'Science Fiction',
  'Thriller',
  'War',
  'Western',
] as const

export type StandardGenre = typeof STANDARD_GENRES[number]

