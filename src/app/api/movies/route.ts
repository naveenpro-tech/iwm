import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const genre = searchParams.get('genre')
    const language = searchParams.get('language')
    const sortBy = searchParams.get('sortBy') || 'popularity'
    const search = searchParams.get('search')

    const offset = (page - 1) * limit

    // Build query
    let query = supabase
      .from('movies')
      .select(`
        *,
        movie_genres!inner(
          genres(id, name, slug)
        ),
        cast_members(
          id,
          character_name,
          cast_order,
          people(id, name, profile_path)
        ),
        crew_members(
          id,
          job,
          department,
          people(id, name, profile_path)
        )
      `, { count: 'exact' })

    // Apply filters
    if (genre) {
      query = query.eq('movie_genres.genres.slug', genre)
    }

    if (language) {
      query = query.eq('original_language', language)
    }

    if (search) {
      query = query.ilike('title', `%${search}%`)
    }

    // Apply sorting
    switch (sortBy) {
      case 'popularity':
        query = query.order('popularity', { ascending: false })
        break
      case 'rating':
        query = query.order('vote_average', { ascending: false })
        break
      case 'release_date':
        query = query.order('release_date', { ascending: false })
        break
      case 'title':
        query = query.order('title', { ascending: true })
        break
      default:
        query = query.order('popularity', { ascending: false })
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1)

    const { data: movies, error, count } = await query

    if (error) {
      console.error('Error fetching movies:', error)
      return NextResponse.json(
        { error: 'Failed to fetch movies', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: movies || [],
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

    const { data: movie, error } = await supabase
      .from('movies')
      .insert(body)
      .select()
      .single()

    if (error) {
      console.error('Error creating movie:', error)
      return NextResponse.json(
        { error: 'Failed to create movie', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: movie,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

