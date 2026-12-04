import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const data = await prisma.barber.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data barber' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const pengalaman = typeof body.pengalaman === 'string' ? body.pengalaman.trim() : '';

    if (!nama || !pengalaman) {
      return NextResponse.json({ error: 'Nama dan pengalaman wajib diisi' }, { status: 400 });
    }

    const baru = await prisma.barber.create({
      data: { nama: nama.slice(0, 100), pengalaman: pengalaman.slice(0, 100) },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan barber' }, { status: 500 });
  }
}
