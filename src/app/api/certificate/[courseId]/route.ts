import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const secret = process.env.NEXTAUTH_SECRET;

// Format date to "March 27, 2025"
const formatDate = (date: Date | null | string) => {
  if (!date) return null;
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

export async function GET(
  req: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const token = await getToken({ req, secret });
  const { courseId } = await params;

  console.log(`Processing certificate for courseId: ${courseId}`);

  if (!token || !token.email) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  if (!courseId) {
    return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: token.email },
      select: { id: true, name: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    console.log(`Looking for user reports for userId: ${user.id}, courseId: ${courseId}`);

    // Cari UserReport yang memiliki quizPassed = true
    const report = await prisma.userReport.findFirst({
      where: {
        userId: user.id,
        courseId: courseId,
        quizPassed: true,
      },
      select: {
        quizAttemptedAt: true,
        course: {
          select: {
            title: true,
            thumbnail: true,
          },
        },
      },
    });

    console.log('Report data found:', report);

    if (!report) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    const originalDate = report.quizAttemptedAt;
    console.log('Original date from DB:', originalDate);

    const plus5Years = originalDate
      ? new Date(new Date(originalDate).setFullYear(
          new Date(originalDate).getFullYear() + 5
        ))
      : null;

    const certificateData = {
      name: user.name,
      quizAttemptedAt: formatDate(originalDate),
      quizAttemptedAtPlus5Years: formatDate(plus5Years),
      courseTitle: report.course.title,
      thumbnail: report.course.thumbnail,
      status: 'Active',
    };

    console.log('Certificate data being returned:', certificateData);
    return NextResponse.json(certificateData);
  } catch (error) {
    console.error('[GET_CERTIFICATE_ERROR]', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}