import { NextResponse } from 'next/server';
import { getCookieBaseOptions } from '@/lib/security';

export async function POST() {
  const response = NextResponse.json({ message: 'Logout customer berhasil' });
  response.cookies.set({
    ...getCookieBaseOptions(),
    name: 'customer_token',
    value: '',
    expires: new Date(0),
    maxAge: 0,
  });
  return response;
}
