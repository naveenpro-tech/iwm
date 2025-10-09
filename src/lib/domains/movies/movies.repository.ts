/**
 * Movies Domain - Repository Layer
 * 
 * This file handles all database operations for the Movies domain.
 * 
 * WHY THIS EXISTS (ELI5):
 * Think of a repository as a librarian:
 * - You ask the librarian for a book (data)
 * - The librarian knows where to find it (database queries)
 * - You don't need to know how the library is organized
 * 
 * The repository hides database complexity from the rest of the app.
 * This makes it easy to switch databases later!
 */

import type { DatabaseAdapter } from '@/lib/adapters/database.adapter'
import type {
  Movie,
  Genre,
  CastMember,
  CrewMember,
  MovieRating,
  MovieReview,
  CreateMovieDTO,
  UpdateMovieDTO,
  CreateReviewDTO,
  MovieStats,
} from './movies.types'

/**
 * Movies Repository
 * 
 * This class handles all database operations for movies.
 * It uses the DatabaseAdapter, so it works with any database!
 */
export class MoviesRepository {
  constructor(private db: DatabaseAdapter) {}

  // ========================================================================
  // MOVIE CRUD
  // ========================================================================

  /**
   * Find a movie by ID
   */
  async findById(id: string): Promise<Movie | null> {
    const result = await this.db.findOne<Movie>('movies', id)
    return result.data
  }

  /**
   * Find many movies with filters
   */
  async findMany(options: {
    page: number
    limit: number
    sortBy: string
    sortOrder: 'asc' | 'desc'
    filters?: {
      genreId?: string
      year?: number
      status?: string
      search?: string
    }
  }): Promise<{ data: Movie[]; total: number }> {
    const offset = (options.page - 1) * options.limit

    // Build filter object
    const filter: Record<string, any> = {}
    if (options.filters?.status) {
      filter.status = options.filters.status
    }
    if (options.filters?.year) {
      filter.releaseDate = { year: options.filters.year }
    }

    const result = await this.db.findMany<Movie>('movies', {
      filter,
      sort: [{ field: options.sortBy, order: options.sortOrder }],
      limit: options.limit,
      offset,
    })

    return {
      data: result.data || [],
      total: result.count || 0,
    }
  }

  /**
   * Create a new movie
   */
  async create(data: CreateMovieDTO): Promise<Movie> {
    const result = await this.db.create<Movie>('movies', {
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    if (!result.data) {
      throw new Error('Failed to create movie')
    }

    return result.data
  }

  /**
   * Update a movie
   */
  async update(id: string, data: UpdateMovieDTO): Promise<Movie> {
    const result = await this.db.update<Movie>('movies', id, {
      ...data,
      updatedAt: new Date(),
    })

    if (!result.data) {
      throw new Error('Failed to update movie')
    }

    return result.data
  }

  /**
   * Delete a movie
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete('movies', id)
    return result.data || false
  }

  // ========================================================================
  // GENRES
  // ========================================================================

  /**
   * Get all genres for a movie
   */
  async getMovieGenres(movieId: string): Promise<Genre[]> {
    // This would typically be a JOIN query
    // For now, simplified version
    const result = await this.db.query<Genre[]>(
      `
      SELECT g.* FROM genres g
      INNER JOIN movie_genres mg ON g.id = mg.genre_id
      WHERE mg.movie_id = $1
      `,
      [movieId]
    )

    return result.data || []
  }

  /**
   * Associate genres with a movie
   */
  async associateGenres(movieId: string, genreIds: string[]): Promise<void> {
    // Delete existing associations
    await this.db.query(
      'DELETE FROM movie_genres WHERE movie_id = $1',
      [movieId]
    )

    // Create new associations
    for (const genreId of genreIds) {
      await this.db.create('movie_genres', {
        movieId,
        genreId,
      })
    }
  }

  // ========================================================================
  // CAST & CREW
  // ========================================================================

  /**
   * Get cast for a movie
   */
  async getMovieCast(movieId: string): Promise<CastMember[]> {
    const result = await this.db.query<CastMember[]>(
      `
      SELECT c.*, p.name as person_name, p.profile_url
      FROM cast_members c
      INNER JOIN people p ON c.person_id = p.id
      WHERE c.movie_id = $1
      ORDER BY c.order ASC
      `,
      [movieId]
    )

    return result.data || []
  }

  /**
   * Get crew for a movie
   */
  async getMovieCrew(movieId: string): Promise<CrewMember[]> {
    const result = await this.db.query<CrewMember[]>(
      `
      SELECT c.*, p.name as person_name, p.profile_url
      FROM crew_members c
      INNER JOIN people p ON c.person_id = p.id
      WHERE c.movie_id = $1
      ORDER BY c.department, c.job
      `,
      [movieId]
    )

    return result.data || []
  }

  // ========================================================================
  // RATINGS & REVIEWS
  // ========================================================================

  /**
   * Get user's rating for a movie
   */
  async getUserRating(movieId: string, userId: string): Promise<MovieRating | null> {
    const result = await this.db.query<MovieRating>(
      `
      SELECT * FROM movie_ratings
      WHERE movie_id = $1 AND user_id = $2
      `,
      [movieId, userId]
    )

    return result.data?.[0] || null
  }

  /**
   * Get user's review for a movie
   */
  async getUserReview(movieId: string, userId: string): Promise<MovieReview | null> {
    const result = await this.db.query<MovieReview>(
      `
      SELECT * FROM movie_reviews
      WHERE movie_id = $1 AND user_id = $2
      `,
      [movieId, userId]
    )

    return result.data?.[0] || null
  }

  /**
   * Upsert a movie rating
   */
  async upsertRating(userId: string, movieId: string, rating: number): Promise<void> {
    await this.db.query(
      `
      INSERT INTO movie_ratings (user_id, movie_id, rating, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      ON CONFLICT (user_id, movie_id)
      DO UPDATE SET rating = $3, updated_at = NOW()
      `,
      [userId, movieId, rating]
    )
  }

  /**
   * Create a movie review
   */
  async createReview(userId: string, data: CreateReviewDTO): Promise<void> {
    await this.db.create('movie_reviews', {
      userId,
      movieId: data.movieId,
      title: data.title,
      content: data.content,
      rating: data.rating,
      spoilers: data.spoilers,
      helpful: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  /**
   * Get movie statistics
   */
  async getMovieStats(movieId: string): Promise<MovieStats | null> {
    const result = await this.db.query<MovieStats>(
      `
      SELECT
        movie_id,
        AVG(rating) as average_rating,
        COUNT(*) as rating_count,
        (SELECT COUNT(*) FROM movie_reviews WHERE movie_id = $1) as review_count,
        0 as view_count,
        0 as watchlist_count,
        0 as favorite_count
      FROM movie_ratings
      WHERE movie_id = $1
      GROUP BY movie_id
      `,
      [movieId]
    )

    return result.data?.[0] || null
  }

  // ========================================================================
  // SEARCH & RECOMMENDATIONS
  // ========================================================================

  /**
   * Search movies by title
   */
  async searchByTitle(query: string, limit: number = 10): Promise<Movie[]> {
    const result = await this.db.query<Movie>(
      `
      SELECT * FROM movies
      WHERE title ILIKE $1 OR original_title ILIKE $1
      ORDER BY title
      LIMIT $2
      `,
      [`%${query}%`, limit]
    )

    return result.data || []
  }

  /**
   * Get recommended movies based on a movie
   */
  async getRecommendations(movieId: string, limit: number = 10): Promise<Movie[]> {
    // Simplified recommendation: movies with similar genres
    const result = await this.db.query<Movie>(
      `
      SELECT DISTINCT m.*
      FROM movies m
      INNER JOIN movie_genres mg ON m.id = mg.movie_id
      WHERE mg.genre_id IN (
        SELECT genre_id FROM movie_genres WHERE movie_id = $1
      )
      AND m.id != $1
      ORDER BY m.release_date DESC
      LIMIT $2
      `,
      [movieId, limit]
    )

    return result.data || []
  }

  /**
   * Get trending movies
   */
  async getTrending(limit: number = 10): Promise<Movie[]> {
    // Simplified trending: recent movies with high ratings
    const result = await this.db.query<Movie>(
      `
      SELECT m.*, AVG(r.rating) as avg_rating
      FROM movies m
      LEFT JOIN movie_ratings r ON m.id = r.movie_id
      WHERE m.release_date >= NOW() - INTERVAL '6 months'
      GROUP BY m.id
      ORDER BY avg_rating DESC, m.release_date DESC
      LIMIT $1
      `,
      [limit]
    )

    return result.data || []
  }
}

