import { NextResponse } from 'next/server'

import { COOKIE_SESSION } from '@/lib/session'

export async function POST() {
  const response = NextResponse.json({ ok: true })
  response.cookies.delete(COOKIE_SESSION)
  response.cookies.delete('carnet_auth')
  return response
}
