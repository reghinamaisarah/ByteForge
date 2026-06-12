import { NextResponse } from 'next/server';
import { UpdateProfileLinksSchema } from '@/lib/schema';
import { prisma } from '@/prisma';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    const body = await req.json();
    const validatedData = UpdateProfileLinksSchema.parse(body);


    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: {
        linkedin: validatedData.linkedin,
        githubProfile: validatedData.githubProfile,
        instagram: validatedData.instagram,
        otherPortfolios: validatedData.otherPortfolios,
      },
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
