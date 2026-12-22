'use client'

import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

function getCookie(name: string) {
  if (typeof document === 'undefined') return null
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift()
  return null
}

function setCookie(name: string, value: string, days: number) {
  if (typeof document === 'undefined') return
  let expires = ''
  if (days) {
    const date = new Date()
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000))
    expires = '; expires=' + date.toUTCString()
  }
  document.cookie = name + '=' + (value || '') + expires + '; path=/'
}

export default function Tracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Determine or create session_id
    let sessionId = getCookie('qm_session_id')
    if (!sessionId) {
      sessionId = generateUUID()
      setCookie('qm_session_id', sessionId, 365) // Persist for 1 year
    }

    // Extract all search params
    const queryParams: Record<string, string> = {}
    searchParams.forEach((value, key) => {
      queryParams[key] = value
    })

    // Capture and save campaign ID to cookies
    const campaignId = searchParams.get('utm_id') || searchParams.get('tt_campaignid') || searchParams.get('campaign_id')
    if (campaignId) {
      setCookie('qm_campaign_id', campaignId, 30) // Persist for 30 days
      setCookie('rivomart_campaign_id', campaignId, 30)
    }

    const payload = {
      session_id: sessionId,
      url: window.location.href,
      pathname,
      referrer: document.referrer,
      utm_source: searchParams.get('utm_source') || null,
      utm_medium: searchParams.get('utm_medium') || null,
      utm_campaign: searchParams.get('utm_campaign') || null,
      utm_term: searchParams.get('utm_term') || null,
      utm_content: searchParams.get('utm_content') || null,
      query_params: Object.keys(queryParams).length > 0 ? queryParams : null,
    }

    // Send tracking data
    fetch('/api/track', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }).catch(err => {
      console.error('Failed to send tracking data', err)
    })

  }, [pathname, searchParams]) // Re-run when path or params change

  return null // This component doesn't render anything
}
