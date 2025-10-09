import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase/client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status') || 'open'
    const roleType = searchParams.get('roleType')
    const location = searchParams.get('location')

    const offset = (page - 1) * limit

    let query = supabase
      .from('casting_calls')
      .select(`
        *,
        users(id, username, full_name, avatar_url, is_industry_professional),
        applications(id, status)
      `, { count: 'exact' })

    if (status) {
      query = query.eq('status', status)
    }

    if (roleType) {
      query = query.eq('role_type', roleType)
    }

    if (location) {
      query = query.ilike('location', `%${location}%`)
    }

    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data: castingCalls, error, count } = await query

    if (error) {
      console.error('Error fetching casting calls:', error)
      return NextResponse.json(
        { error: 'Failed to fetch casting calls', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: castingCalls || [],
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
      posted_by,
      project_title,
      role_title,
      role_type,
      description,
      requirements,
      compensation,
      location,
      application_deadline,
      start_date,
      end_date,
    } = body

    if (!posted_by || !project_title || !role_title || !description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const { data: castingCall, error } = await supabase
      .from('casting_calls')
      .insert({
        posted_by,
        project_title,
        role_title,
        role_type,
        description,
        requirements: requirements || [],
        compensation,
        location,
        application_deadline,
        start_date,
        end_date,
        status: 'open',
      })
      .select(`
        *,
        users(id, username, full_name, avatar_url)
      `)
      .single()

    if (error) {
      console.error('Error creating casting call:', error)
      return NextResponse.json(
        { error: 'Failed to create casting call', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: castingCall,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

