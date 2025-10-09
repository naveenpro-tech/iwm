/**
 * Movies Domain - Service Layer
 * 
 * This file contains business logic for the Movies domain.
 * 
 * WHY THIS EXISTS (ELI5):
 * Imagine a restaurant:
 * - Repository = Kitchen (where food is stored and prepared)
 * - Service = Waiter (takes your order, brings food, handles special requests)
 * - Controller/API = Menu (what customers see and interact with)
 * 
 * The service layer is the "waiter" - it knows the business rules,
 * coordinates between different parts, and makes sure everything works correctly.
 */

import type {
  Movie,
  MovieWithDetails,
  CreateMovieDTO,
  UpdateMovieDTO,
  CreateRatingDTO,
  CreateReviewDTO,
  ListMoviesQuery,
  PaginatedResponse,
  ServiceResult,
  MovieStats,
} from './movies.types'
import { MOVIE_CONSTANTS } from './movies.types'
import { MoviesRepository } from './movies.repository'
import { createDatabaseAdapter } from '@/lib/adapters/database.adapter'

/**
 * Movies Service
 * 
 * This class contains all business logic for movies.
 * It can be extracted into a separate microservice later!
 */
export class MoviesService {
  private repository: MoviesRepository

  constructor() {
    const db = createDatabaseAdapter()
    this.repository = new MoviesRepository(db)
  }

  // ========================================================================
  // MOVIE CRUD OPERATIONS
  // ========================================================================

  /**
   * Get a single movie by ID with all details
   */
  async getMovieById(movieId: string, userId?: string): Promise<ServiceResult<MovieWithDetails>> {
    try {
      const movie = await this.repository.findById(movieId)
      
      if (!movie) {
        return {
          success: false,
          error: {
            code: 'MOVIE_NOT_FOUND',
            message: 'Movie not found',
          },
        }
      }

      // Fetch related data
      const [genres, cast, crew, stats, userRating, userReview] = await Promise.all([
        this.repository.getMovieGenres(movieId),
        this.repository.getMovieCast(movieId),
        this.repository.getMovieCrew(movieId),
        this.repository.getMovieStats(movieId),
        userId ? this.repository.getUserRating(movieId, userId) : Promise.resolve(null),
        userId ? this.repository.getUserReview(movieId, userId) : Promise.resolve(null),
      ])

      const movieWithDetails: MovieWithDetails = {
        ...movie,
        genres,
        cast,
        crew,
        averageRating: stats?.averageRating,
        ratingCount: stats?.ratingCount,
        reviewCount: stats?.reviewCount,
        userRating: userRating?.rating,
        userReview: userReview || undefined,
      }

      return {
        success: true,
        data: movieWithDetails,
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch movie',
          details: error,
        },
      }
    }
  }

  /**
   * List movies with pagination and filters
   */
  async listMovies(query: ListMoviesQuery): Promise<ServiceResult<PaginatedResponse<Movie>>> {
    try {
      // Validate and set defaults
      const page = Math.max(1, query.page || 1)
      const limit = Math.min(
        query.limit || MOVIE_CONSTANTS.DEFAULT_PAGE_SIZE,
        MOVIE_CONSTANTS.MAX_PAGE_SIZE
      )

      const result = await this.repository.findMany({
        page,
        limit,
        sortBy: query.sortBy || 'releaseDate',
        sortOrder: query.sortOrder || 'desc',
        filters: {
          genreId: query.genreId,
          year: query.year,
          status: query.status,
          search: query.search,
        },
      })

      return {
        success: true,
        data: {
          data: result.data,
          pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
          },
        },
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to list movies',
          details: error,
        },
      }
    }
  }

  /**
   * Create a new movie
   */
  async createMovie(data: CreateMovieDTO): Promise<ServiceResult<Movie>> {
    try {
      // Validate input
      const validation = this.validateMovieData(data)
      if (!validation.valid) {
        return {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid movie data',
            details: validation.errors,
          },
        }
      }

      const movie = await this.repository.create(data)

      // If genres provided, associate them
      if (data.genreIds && data.genreIds.length > 0) {
        await this.repository.associateGenres(movie.id, data.genreIds)
      }

      return {
        success: true,
        data: movie,
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create movie',
          details: error,
        },
      }
    }
  }

  /**
   * Update an existing movie
   */
  async updateMovie(movieId: string, data: UpdateMovieDTO): Promise<ServiceResult<Movie>> {
    try {
      // Check if movie exists
      const existing = await this.repository.findById(movieId)
      if (!existing) {
        return {
          success: false,
          error: {
            code: 'MOVIE_NOT_FOUND',
            message: 'Movie not found',
          },
        }
      }

      const movie = await this.repository.update(movieId, data)

      return {
        success: true,
        data: movie,
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update movie',
          details: error,
        },
      }
    }
  }

  /**
   * Delete a movie
   */
  async deleteMovie(movieId: string): Promise<ServiceResult<boolean>> {
    try {
      const success = await this.repository.delete(movieId)

      if (!success) {
        return {
          success: false,
          error: {
            code: 'MOVIE_NOT_FOUND',
            message: 'Movie not found',
          },
        }
      }

      return {
        success: true,
        data: true,
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete movie',
          details: error,
        },
      }
    }
  }

  // ========================================================================
  // RATING & REVIEW OPERATIONS
  // ========================================================================

  /**
   * Rate a movie
   */
  async rateMovie(userId: string, data: CreateRatingDTO): Promise<ServiceResult<boolean>> {
    try {
      // Validate rating
      if (data.rating < MOVIE_CONSTANTS.MIN_RATING || data.rating > MOVIE_CONSTANTS.MAX_RATING) {
        return {
          success: false,
          error: {
            code: 'INVALID_RATING',
            message: `Rating must be between ${MOVIE_CONSTANTS.MIN_RATING} and ${MOVIE_CONSTANTS.MAX_RATING}`,
          },
        }
      }

      // Check if movie exists
      const movie = await this.repository.findById(data.movieId)
      if (!movie) {
        return {
          success: false,
          error: {
            code: 'MOVIE_NOT_FOUND',
            message: 'Movie not found',
          },
        }
      }

      // Upsert rating (create or update)
      await this.repository.upsertRating(userId, data.movieId, data.rating)

      return {
        success: true,
        data: true,
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to rate movie',
          details: error,
        },
      }
    }
  }

  /**
   * Create a movie review
   */
  async createReview(userId: string, data: CreateReviewDTO): Promise<ServiceResult<boolean>> {
    try {
      // Validate review
      if (data.content.length < MOVIE_CONSTANTS.MIN_REVIEW_LENGTH) {
        return {
          success: false,
          error: {
            code: 'REVIEW_TOO_SHORT',
            message: `Review must be at least ${MOVIE_CONSTANTS.MIN_REVIEW_LENGTH} characters`,
          },
        }
      }

      if (data.content.length > MOVIE_CONSTANTS.MAX_REVIEW_LENGTH) {
        return {
          success: false,
          error: {
            code: 'REVIEW_TOO_LONG',
            message: `Review must be at most ${MOVIE_CONSTANTS.MAX_REVIEW_LENGTH} characters`,
          },
        }
      }

      // Check if movie exists
      const movie = await this.repository.findById(data.movieId)
      if (!movie) {
        return {
          success: false,
          error: {
            code: 'MOVIE_NOT_FOUND',
            message: 'Movie not found',
          },
        }
      }

      await this.repository.createReview(userId, data)

      return {
        success: true,
        data: true,
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create review',
          details: error,
        },
      }
    }
  }

  // ========================================================================
  // HELPER METHODS
  // ========================================================================

  /**
   * Validate movie data
   */
  private validateMovieData(data: CreateMovieDTO): { valid: boolean; errors?: any[] } {
    const errors: any[] = []

    if (!data.title || data.title.trim().length === 0) {
      errors.push({ field: 'title', message: 'Title is required' })
    }

    if (!data.overview || data.overview.trim().length === 0) {
      errors.push({ field: 'overview', message: 'Overview is required' })
    }

    if (data.runtime < MOVIE_CONSTANTS.MIN_RUNTIME || data.runtime > MOVIE_CONSTANTS.MAX_RUNTIME) {
      errors.push({
        field: 'runtime',
        message: `Runtime must be between ${MOVIE_CONSTANTS.MIN_RUNTIME} and ${MOVIE_CONSTANTS.MAX_RUNTIME} minutes`,
      })
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    }
  }
}

// ========================================================================
// SINGLETON INSTANCE (for convenience)
// ========================================================================

let moviesServiceInstance: MoviesService | null = null

export function getMoviesService(): MoviesService {
  if (!moviesServiceInstance) {
    moviesServiceInstance = new MoviesService()
  }
  return moviesServiceInstance
}

