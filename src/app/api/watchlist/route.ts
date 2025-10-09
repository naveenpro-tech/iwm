import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')
    const priority = searchParams.get('priority')
    const sortBy = searchParams.get('sortBy') || 'added_date'

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    let query = supabase
      .from('watchlist')
      .select(`
        *,
        movies(
          id,
          title,
          poster_path,
          backdrop_path,
          release_date,
          runtime,
          vote_average,
          overview,
          movie_genres(
            genres(name, slug)
          )
        )
      `)
      .eq('user_id', userId)

    if (priority) {
      query = query.eq('priority', priority)
    }

    // Apply sorting
    switch (sortBy) {
      case 'added_date':
        query = query.order('created_at', { ascending: false })
        break
      case 'release_date':
        query = query.order('movies.release_date', { ascending: false })
        break
      case 'title':
        query = query.order('movies.title', { ascending: true })
        break
      case 'priority':
        query = query.order('priority', { ascending: false })
        break
      default:
        query = query.order('created_at', { ascending: false })
    }

    const { data: watchlist, error } = await query

    if (error) {
      console.error('Error fetching watchlist:', error)
      return NextResponse.json(
        { error: 'Failed to fetch watchlist', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: watchlist || [],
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
    const { user_id, movie_id, priority, notes } = body

    if (!user_id || !movie_id) {
      return NextResponse.json(
        { error: 'User ID and Movie ID are required' },
        { status: 400 }
      )
    }

    const { data: item, error } = await supabase
      .from('watchlist')
      .insert({
        user_id,
        movie_id,
        priority: priority || 'medium',
        notes,
      })
      .select(`
        *,
        movies(id, title, poster_path, release_date)
      `)
      .single()

    if (error) {
      console.error('Error adding to watchlist:', error)
      return NextResponse.json(
        { error: 'Failed to add to watchlist', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: item,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, priority, notes } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Watchlist item ID is required' },
        { status: 400 }
      )
    }

    const updates: any = {}
    if (priority !== undefined) updates.priority = priority
    if (notes !== undefined) updates.notes = notes

    const { data: item, error } = await supabase
      .from('watchlist')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        movies(id, title, poster_path, release_date)
      `)
      .single()

    if (error) {
      console.error('Error updating watchlist item:', error)
      return NextResponse.json(
        { error: 'Failed to update watchlist item', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: item,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Watchlist item ID is required' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('watchlist')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error removing from watchlist:', error)
      return NextResponse.json(
        { error: 'Failed to remove from watchlist', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Removed from watchlist',
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

