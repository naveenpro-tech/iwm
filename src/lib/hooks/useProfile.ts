/**
 * Profile Hook - Fetch and manage user profile data
 */

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'

export interface ProfileData {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  location: string | null
  website: string | null
  is_verified: boolean
  is_admin: boolean
  is_industry_professional: boolean
  created_at: string
  updated_at: string
}

export interface ProfileStats {
  reviews: number
  watchlist: number
  favorites: number
  followers: number
  following: number
}

export function useProfile(userId: string | null) {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [stats, setStats] = useState<ProfileStats>({
    reviews: 0,
    watchlist: 0,
    favorites: 0,
    followers: 0,
    following: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    fetchProfile()
    fetchStats()
  }, [userId])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      setProfile(data)
    } catch (err) {
      setError(err as Error)
      console.error('Error fetching profile:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      // Fetch reviews count
      const { count: reviewsCount } = await supabase
        .from('movie_reviews')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      // Fetch watchlist count
      const { count: watchlistCount } = await supabase
        .from('watchlist')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      // Fetch favorites count
      const { count: favoritesCount } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      // Fetch followers count
      const { count: followersCount } = await supabase
        .from('user_follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId)

      // Fetch following count
      const { count: followingCount } = await supabase
        .from('user_follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', userId)

      setStats({
        reviews: reviewsCount || 0,
        watchlist: watchlistCount || 0,
        favorites: favoritesCount || 0,
        followers: followersCount || 0,
        following: followingCount || 0,
      })
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  const updateProfile = async (updates: Partial<ProfileData>) => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      setProfile(data)
      return { data, error: null }
    } catch (err) {
      setError(err as Error)
      console.error('Error updating profile:', err)
      return { data: null, error: err as Error }
    } finally {
      setLoading(false)
    }
  }

  const uploadAvatar = async (file: File) => {
    try {
      setLoading(true)

      // Upload to Vercel Blob via API
      const response = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        body: file,
      })

      if (!response.ok) {
        const { error } = await response.json()
        throw new Error(error || 'Upload failed')
      }

      const blob = await response.json()

      // Update profile with new avatar URL
      const { data, error } = await supabase
        .from('users')
        .update({ avatar_url: blob.url })
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      setProfile(data)
      return { data: blob.url, error: null }
    } catch (err) {
      setError(err as Error)
      console.error('Error uploading avatar:', err)
      return { data: null, error: err as Error }
    } finally {
      setLoading(false)
    }
  }

  const refetch = () => {
    fetchProfile()
    fetchStats()
  }

  return {
    profile,
    stats,
    loading,
    error,
    updateProfile,
    uploadAvatar,
    refetch,
  }
}

