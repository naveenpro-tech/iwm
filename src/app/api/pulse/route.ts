import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const userId = searchParams.get('userId')
    const pulseType = searchParams.get('type')
    const movieId = searchParams.get('movieId')

    const offset = (page - 1) * limit

    let query = supabase
      .from('pulses')
      .select(`
        *,
        users(id, username, full_name, avatar_url, is_verified),
        movies(id, title, poster_path),
        pulse_likes(user_id),
        pulse_comments(
          id,
          content,
          created_at,
          users(id, username, avatar_url)
        )
      `, { count: 'exact' })
      .eq('status', 'published')

    if (userId) {
      query = query.eq('user_id', userId)
    }

    if (pulseType) {
      query = query.eq('pulse_type', pulseType)
    }

    if (movieId) {
      query = query.eq('related_movie_id', movieId)
    }

    query = query
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data: pulses, error, count } = await query

    if (error) {
      console.error('Error fetching pulses:', error)
      return NextResponse.json(
        { error: 'Failed to fetch pulses', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: pulses || [],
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
    const { user_id, content, media_urls, pulse_type, related_movie_id } = body

    if (!user_id || !content) {
      return NextResponse.json(
        { error: 'User ID and content are required' },
        { status: 400 }
      )
    }

    const { data: pulse, error } = await supabase
      .from('pulses')
      .insert({
        user_id,
        content,
        media_urls: media_urls || [],
        pulse_type: pulse_type || 'general',
        related_movie_id,
        status: 'published',
      })
      .select(`
        *,
        users(id, username, full_name, avatar_url, is_verified)
      `)
      .single()

    if (error) {
      console.error('Error creating pulse:', error)
      return NextResponse.json(
        { error: 'Failed to create pulse', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: pulse,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

