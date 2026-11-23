import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const SECRET_KEY = process.env.JWT_SECRET || 'barbershop-super-secret-jwt-key-2026';
const key = new TextEncoder().encode(SECRET_KEY);

export interface TokenPayload {
  id: number;
  email: string;
  name: string;
  role?: 'admin' | 'customer';
}

export async function signToken(payload: TokenPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key);
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  const verified = await verifyToken(token);
  if (!verified || verified.role === 'customer') return null;
  return verified;
}

export async function getSessionCustomer(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('customer_token')?.value;
  if (!token) return null;
  const verified = await verifyToken(token);
  if (!verified || verified.role !== 'customer') return null;
  return verified;
}
