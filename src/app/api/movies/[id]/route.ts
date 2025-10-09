import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: movie, error } = await supabase
      .from('movies')
      .select(`
        *,
        movie_genres(
          genres(id, name, slug)
        ),
        cast_members(
          id,
          character_name,
          cast_order,
          people(id, name, profile_path, biography, birth_date, place_of_birth)
        ),
        crew_members(
          id,
          job,
          department,
          people(id, name, profile_path, biography)
        ),
        movie_ratings(
          id,
          rating,
          user_id,
          created_at
        ),
        movie_reviews(
          id,
          title,
          content,
          rating,
          is_spoiler,
          likes_count,
          created_at,
          users(id, username, full_name, avatar_url)
        )
      `)
      .eq('id', params.id)
      .single()

    if (error) {
      console.error('Error fetching movie:', error)
      return NextResponse.json(
        { error: 'Movie not found', details: error.message },
        { status: 404 }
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

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    const { data: movie, error } = await supabase
      .from('movies')
      .update(body)
      .eq('id', params.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating movie:', error)
      return NextResponse.json(
        { error: 'Failed to update movie', details: error.message },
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await supabase
      .from('movies')
      .delete()
      .eq('id', params.id)

    if (error) {
      console.error('Error deleting movie:', error)
      return NextResponse.json(
        { error: 'Failed to delete movie', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Movie deleted successfully',
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

