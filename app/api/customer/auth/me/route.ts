import { NextResponse } from 'next/server';
import { getSessionCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getSessionCustomer();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const customer = await prisma.customer.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      nama: true,
      email: true,
      no_hp: true,
      createdAt: true,
    },
  });

  if (!customer) {
    return NextResponse.json({ error: 'Customer tidak ditemukan' }, { status: 404 });
  }

  return NextResponse.json({ customer });
}
