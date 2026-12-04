import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { isValidPhone } from '@/lib/security';

export async function GET() {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const data = await prisma.pelanggan.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data pelanggan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const no_hp = typeof body.no_hp === 'string' ? body.no_hp.trim() : '';

    if (!nama || !no_hp) {
      return NextResponse.json({ error: 'Nama dan nomor HP wajib diisi' }, { status: 400 });
    }
    if (nama.length > 100) {
      return NextResponse.json({ error: 'Nama maksimal 100 karakter' }, { status: 400 });
    }
    if (!isValidPhone(no_hp)) {
      return NextResponse.json({ error: 'Nomor HP harus terdiri dari 9–15 digit angka' }, { status: 400 });
    }

    const baru = await prisma.pelanggan.create({
      data: { nama, no_hp },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan pelanggan' }, { status: 500 });
  }
}
