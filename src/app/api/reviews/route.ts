import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const movieId = searchParams.get('movieId')
    const userId = searchParams.get('userId')
    const sortBy = searchParams.get('sortBy') || 'recent'
    const minRating = searchParams.get('minRating')
    const hasSpoilers = searchParams.get('hasSpoilers')

    const offset = (page - 1) * limit

    let query = supabase
      .from('movie_reviews')
      .select(`
        *,
        users(id, username, full_name, avatar_url, is_verified),
        movies(id, title, poster_path, release_date)
      `, { count: 'exact' })

    // Apply filters
    if (movieId) {
      query = query.eq('movie_id', movieId)
    }

    if (userId) {
      query = query.eq('user_id', userId)
    }

    if (minRating) {
      query = query.gte('rating', parseFloat(minRating))
    }

    if (hasSpoilers !== null && hasSpoilers !== undefined) {
      query = query.eq('is_spoiler', hasSpoilers === 'true')
    }

    // Only show published reviews
    query = query.eq('status', 'published')

    // Apply sorting
    switch (sortBy) {
      case 'recent':
        query = query.order('created_at', { ascending: false })
        break
      case 'popular':
        query = query.order('likes_count', { ascending: false })
        break
      case 'rating_high':
        query = query.order('rating', { ascending: false })
        break
      case 'rating_low':
        query = query.order('rating', { ascending: true })
        break
      default:
        query = query.order('created_at', { ascending: false })
    }

    query = query.range(offset, offset + limit - 1)

    const { data: reviews, error, count } = await query

    if (error) {
      console.error('Error fetching reviews:', error)
      return NextResponse.json(
        { error: 'Failed to fetch reviews', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: reviews || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { movie_id, user_id, title, content, rating, is_spoiler } = body

    if (!movie_id || !user_id || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const { data: review, error } = await supabase
      .from('movie_reviews')
      .insert({
        movie_id,
        user_id,
        title,
        content,
        rating,
        is_spoiler: is_spoiler || false,
        status: 'published',
      })
      .select(`
        *,
        users(id, username, full_name, avatar_url),
        movies(id, title, poster_path)
      `)
      .single()

    if (error) {
      console.error('Error creating review:', error)
      return NextResponse.json(
        { error: 'Failed to create review', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: review,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

