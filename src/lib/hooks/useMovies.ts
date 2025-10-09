import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api/client'

export interface Movie {
  id: string
  title: string
  original_title: string
  tagline?: string
  overview?: string
  release_date?: string
  runtime?: number
  status?: string
  budget?: number
  revenue?: number
  poster_path?: string
  backdrop_path?: string
  trailer_url?: string
  imdb_id?: string
  tmdb_id?: number
  popularity?: number
  vote_average?: number
  vote_count?: number
  original_language?: string
  adult?: boolean
  created_at?: string
  updated_at?: string
}

export interface UseMoviesOptions {
  page?: number
  limit?: number
  genre?: string
  language?: string
  sortBy?: string
  search?: string
  autoFetch?: boolean
}

export function useMovies(options: UseMoviesOptions = {}) {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })

  const { autoFetch = true, ...params } = options

  const fetchMovies = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await apiClient.getMovies(params)

      if (response.success && response.data) {
        setMovies(response.data as Movie[])
        if (response.pagination) {
          setPagination(response.pagination)
        }
      } else {
        setError(response.error || 'Failed to fetch movies')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (autoFetch) {
      fetchMovies()
    }
  }, [
    params.page,
    params.limit,
    params.genre,
    params.language,
    params.sortBy,
    params.search,
    autoFetch,
  ])

  return {
    movies,
    loading,
    error,
    pagination,
    refetch: fetchMovies,
  }
}

export function useMovie(id: string) {
  const [movie, setMovie] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMovie = async () => {
    if (!id) return

    setLoading(true)
    setError(null)

    try {
      const response = await apiClient.getMovie(id)

      if (response.success && response.data) {
        setMovie(response.data as Movie)
      } else {
        setError(response.error || 'Failed to fetch movie')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMovie()
  }, [id])

  return {
    movie,
    loading,
    error,
    refetch: fetchMovie,
  }
}

