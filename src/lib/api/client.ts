/**
 * API Client for Siddu Platform
 * Centralized API calls to backend routes
 */

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  details?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

class ApiClient {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || ''
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Request failed',
          details: data.details,
        }
      }

      return data
    } catch (error) {
      console.error('API request failed:', error)
      return {
        success: false,
        error: 'Network error',
        details: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  // Movies API
  async getMovies(params?: {
    page?: number
    limit?: number
    genre?: string
    language?: string
    sortBy?: string
    search?: string
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString())
      })
    }
    return this.request(`/api/movies?${queryParams}`)
  }

  async getMovie(id: string) {
    return this.request(`/api/movies/${id}`)
  }

  async createMovie(data: any) {
    return this.request('/api/movies', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Reviews API
  async getReviews(params?: {
    page?: number
    limit?: number
    movieId?: string
    userId?: string
    sortBy?: string
    minRating?: number
    hasSpoilers?: boolean
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString())
      })
    }
    return this.request(`/api/reviews?${queryParams}`)
  }

  async createReview(data: {
    movie_id: string
    user_id: string
    title?: string
    content: string
    rating?: number
    is_spoiler?: boolean
  }) {
    return this.request('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Watchlist API
  async getWatchlist(userId: string, params?: {
    priority?: string
    sortBy?: string
  }) {
    const queryParams = new URLSearchParams({ userId })
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString())
      })
    }
    return this.request(`/api/watchlist?${queryParams}`)
  }

  async addToWatchlist(data: {
    user_id: string
    movie_id: string
    priority?: string
    notes?: string
  }) {
    return this.request('/api/watchlist', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateWatchlistItem(id: string, data: {
    priority?: string
    notes?: string
  }) {
    return this.request('/api/watchlist', {
      method: 'PATCH',
      body: JSON.stringify({ id, ...data }),
    })
  }

  async removeFromWatchlist(id: string) {
    return this.request(`/api/watchlist?id=${id}`, {
      method: 'DELETE',
    })
  }

  // Pulse API
  async getPulses(params?: {
    page?: number
    limit?: number
    userId?: string
    type?: string
    movieId?: string
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString())
      })
    }
    return this.request(`/api/pulse?${queryParams}`)
  }

  async createPulse(data: {
    user_id: string
    content: string
    media_urls?: string[]
    pulse_type?: string
    related_movie_id?: string
  }) {
    return this.request('/api/pulse', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Talent Hub API
  async getTalentProfiles(params?: {
    page?: number
    limit?: number
    skill?: string
    location?: string
    search?: string
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString())
      })
    }
    return this.request(`/api/talent-hub/profiles?${queryParams}`)
  }

  async createTalentProfile(data: any) {
    return this.request('/api/talent-hub/profiles', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getCastingCalls(params?: {
    page?: number
    limit?: number
    status?: string
    roleType?: string
    location?: string
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString())
      })
    }
    return this.request(`/api/talent-hub/casting-calls?${queryParams}`)
  }

  async createCastingCall(data: any) {
    return this.request('/api/talent-hub/casting-calls', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Notifications API
  async getNotifications(userId: string, unreadOnly?: boolean) {
    const queryParams = new URLSearchParams({ userId })
    if (unreadOnly) queryParams.append('unreadOnly', 'true')
    return this.request(`/api/notifications?${queryParams}`)
  }

  async markNotificationAsRead(notificationId: string) {
    return this.request('/api/notifications', {
      method: 'PATCH',
      body: JSON.stringify({ notificationId }),
    })
  }

  async markAllNotificationsAsRead(userId: string) {
    return this.request('/api/notifications', {
      method: 'PATCH',
      body: JSON.stringify({ userId, markAllAsRead: true }),
    })
  }

  async deleteNotification(notificationId: string) {
    return this.request(`/api/notifications?id=${notificationId}`, {
      method: 'DELETE',
    })
  }

  async deleteAllNotifications(userId: string) {
    return this.request(`/api/notifications?userId=${userId}&deleteAll=true`, {
      method: 'DELETE',
    })
  }
}

export const apiClient = new ApiClient()

