import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Use service role key to bypass RLS for tracking insertion
// Assuming NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''
const supabase = createClient(supabaseUrl, supabaseKey)

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      session_id,
      url,
      pathname,
      referrer,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      utm_content,
      query_params
    } = body

    if (!session_id) {
      return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
    }

    // Get IP and City from Vercel headers if available
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || ''
    const city = req.headers.get('x-vercel-ip-city') || ''
    const country = req.headers.get('x-vercel-ip-country') || ''
    const user_agent = req.headers.get('user-agent') || ''

    // 1. Upsert visitor session
    const { error: sessionError } = await supabase
      .from('visitor_sessions')
      .upsert({
        session_id,
        ip_address: ip,
        city,
        country,
        user_agent,
        last_active_at: new Date().toISOString()
      }, { onConflict: 'session_id' })

    if (sessionError) {
      console.error('Error upserting visitor session:', sessionError)
      return NextResponse.json({ error: 'Failed to record session' }, { status: 500 })
    }

    // 2. Insert or Update page view if url is provided
    if (url) {
      const newPage = { url, pathname, timestamp: new Date().toISOString() }

      // Fetch existing page_views for this session
      const { data: existingView } = await supabase
        .from('page_views')
        .select('flow')
        .eq('session_id', session_id)
        .single()

      const flow = existingView?.flow ? [...existingView.flow, newPage] : [newPage]

      const { error: pageViewError } = await supabase
        .from('page_views')
        .upsert({
          session_id,
          url,
          pathname,
          referrer,
          utm_source,
          utm_medium,
          utm_campaign,
          utm_term,
          utm_content,
          query_params,
          flow
        }, { onConflict: 'session_id' })

      if (pageViewError) {
        console.error('Error upserting page view:', pageViewError)
        return NextResponse.json({ error: 'Failed to record page view' }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Tracking API error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
