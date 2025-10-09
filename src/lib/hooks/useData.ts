/**
 * Centralized data fetching hooks for all features
 */

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api/client'

// Generic hook for data fetching
export function useData<T>(
  fetchFn: () => Promise<any>,
  deps: any[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetch = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetchFn()

      if (response.success && response.data) {
        setData(response.data)
      } else {
        setError(response.error || 'Failed to fetch data')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch()
  }, deps)

  return {
    data,
    loading,
    error,
    refetch: fetch,
  }
}

// Reviews hook
export function useReviews(params?: {
  page?: number
  limit?: number
  movieId?: string
  userId?: string
  sortBy?: string
}) {
  return useData(
    () => apiClient.getReviews(params),
    [params?.page, params?.limit, params?.movieId, params?.userId, params?.sortBy]
  )
}

// Watchlist hook
export function useWatchlist(userId: string, params?: {
  priority?: string
  sortBy?: string
}) {
  return useData(
    () => apiClient.getWatchlist(userId, params),
    [userId, params?.priority, params?.sortBy]
  )
}

// Pulse hook
export function usePulses(params?: {
  page?: number
  limit?: number
  userId?: string
  type?: string
  movieId?: string
}) {
  return useData(
    () => apiClient.getPulses(params),
    [params?.page, params?.limit, params?.userId, params?.type, params?.movieId]
  )
}

// Talent profiles hook
export function useTalentProfiles(params?: {
  page?: number
  limit?: number
  skill?: string
  location?: string
  search?: string
}) {
  return useData(
    () => apiClient.getTalentProfiles(params),
    [params?.page, params?.limit, params?.skill, params?.location, params?.search]
  )
}

// Casting calls hook
export function useCastingCalls(params?: {
  page?: number
  limit?: number
  status?: string
  roleType?: string
  location?: string
}) {
  return useData(
    () => apiClient.getCastingCalls(params),
    [params?.page, params?.limit, params?.status, params?.roleType, params?.location]
  )
}

// Notifications hook
export function useNotifications(userId: string, unreadOnly?: boolean) {
  return useData(
    () => apiClient.getNotifications(userId, unreadOnly),
    [userId, unreadOnly]
  )
}

