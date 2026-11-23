import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.barber.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data barber' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama, pengalaman } = body;

    if (!nama || !pengalaman) {
      return NextResponse.json({ error: 'Nama dan pengalaman wajib diisi' }, { status: 400 });
    }

    const baru = await prisma.barber.create({
      data: {
        nama: String(nama).trim(),
        pengalaman: String(pengalaman).trim(),
      },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menambahkan barber' }, { status: 500 });
  }
}
