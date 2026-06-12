import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { z } from 'zod';
import { DeleteAccountSchema } from '@/lib/schema';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = DeleteAccountSchema.parse(body);

    const { deleteEmail, deletePassword } = validatedData;

    // Cek apakah email dari session sama dengan email yang dimasukkan
    if (session.user.email !== deleteEmail) {
      return NextResponse.json({ error: "Email does not match session" }, { status: 403 });
    }

    // Cari user berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email: deleteEmail },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Cek kalau password di database ada
    if (!user.password) {
      return NextResponse.json({ error: "User has no password set" }, { status: 400 });
    }

    // Bandingkan password inputan dengan password di database
    const isPasswordValid = await bcrypt.compare(deletePassword, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    // Kalau password benar, hapus user
    await prisma.user.delete({
      where: { email: deleteEmail },
    });

    return NextResponse.json({ message: "Account deleted successfully" }, { status: 200 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
