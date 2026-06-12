import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const secret = process.env.NEXTAUTH_SECRET;

// Format date to "March 27, 2025"
const formatDate = (date: Date | null) => {
  if (!date) return null;
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

export async function GET(req: NextRequest) {
  const token = await getToken({ req, secret });

  if (!token || !token.email) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    // Get user by email
    const user = await prisma.user.findUnique({
      where: { email: token.email },
      select: {
        id: true,
        name: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get all passed and completed course reports
    const userReports = await prisma.userReport.findMany({
      where: {
        userId: user.id,
        quizPassed: true,
        contentDone: true,
      },
      select: {
        quizAttemptedAt: true,
        course: {
          select: {
            id: true,
            title: true,
            thumbnail: true,
          },
        },
      },
    });

    const data = userReports.map((report) => {
      const quizDate = report.quizAttemptedAt;
      const validUntil = quizDate
        ? new Date(new Date(quizDate).setFullYear(new Date(quizDate).getFullYear() + 5))
        : null;

      return {
        id: report.course.id,
        title: report.course.title,
        lecturer: report.course.lecturer,
        thumbnail: report.course.thumbnail,
        certifiedDate: formatDate(quizDate),
        validUntil: formatDate(validUntil),
        status: 'Active',
      };
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('[GET_CERTIFIED_COURSES_ERROR]', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
