import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skill = searchParams.get('skill')
    const location = searchParams.get('location')
    const search = searchParams.get('search')

    const offset = (page - 1) * limit

    let query = supabase
      .from('talent_profiles')
      .select(`
        *,
        users(id, username, full_name, avatar_url, location),
        talent_skills(
          skills(id, name, category)
        ),
        portfolio_items(
          id,
          title,
          media_url,
          media_type,
          created_at
        )
      `, { count: 'exact' })
      .eq('is_active', true)

    if (skill) {
      query = query.contains('talent_skills.skills.name', [skill])
    }

    if (location) {
      query = query.ilike('users.location', `%${location}%`)
    }

    if (search) {
      query = query.or(`stage_name.ilike.%${search}%,bio.ilike.%${search}%`)
    }

    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data: profiles, error, count } = await query

    if (error) {
      console.error('Error fetching talent profiles:', error)
      return NextResponse.json(
        { error: 'Failed to fetch talent profiles', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: profiles || [],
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
    const {
      user_id,
      stage_name,
      bio,
      experience_years,
      height,
      weight,
      languages,
      profile_video_url,
      resume_url,
    } = body

    if (!user_id || !stage_name) {
      return NextResponse.json(
        { error: 'User ID and stage name are required' },
        { status: 400 }
      )
    }

    const { data: profile, error } = await supabase
      .from('talent_profiles')
      .insert({
        user_id,
        stage_name,
        bio,
        experience_years,
        height,
        weight,
        languages: languages || [],
        profile_video_url,
        resume_url,
        is_active: true,
      })
      .select(`
        *,
        users(id, username, full_name, avatar_url)
      `)
      .single()

    if (error) {
      console.error('Error creating talent profile:', error)
      return NextResponse.json(
        { error: 'Failed to create talent profile', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: profile,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

