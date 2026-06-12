import { NextResponse } from 'next/server';
import { UpdateAccountSchema } from '@/lib/schema';
import { prisma } from '@/prisma';
import { z } from 'zod';
import bcrypt from 'bcryptjs'; // Import bcrypt
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();
    const validatedData = UpdateAccountSchema.parse(body);

    const updatePayload: {password?: string } = {};
    
    // Jika ada newPassword, hash password sebelum diupdate
    if (validatedData.newPassword) {
      const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10); // Hash password dengan salt 10
      updatePayload.password = hashedPassword;
    }

    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: updatePayload,
    });

    return NextResponse.json(updatedUser, { status: 200 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
