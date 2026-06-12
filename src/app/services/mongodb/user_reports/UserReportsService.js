import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";
import InvariantError from "../../../exceptions/InvariantError";
import NotFoundError from "../../../exceptions/NotFoundError";
import { startOfDay, subDays, isSameDay } from 'date-fns';

const prisma = new PrismaClient();

class UserReportsService {
  async getUser(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: userId
        }
      });

      if (!user) throw new NotFoundError('Iser tidak ditemukan');

      return user;
    } catch (error) {
      throw error;
    }
  }

async addProgress(userId, courseId, contents) {
  try {
    if (!contents || contents.length === 0) {
      throw new Error("Contents array is empty.");
    }

    const firstContentId = contents[0];
    const content = await prisma.contents.findUnique({
      where: { id: firstContentId }
    });

    if (!content) {
      throw new Error(`Content with id ${firstContentId} not found.`);
    }

    if (content.title === 'Final Exam') {
      const quizProgress = await prisma.userReport.findFirst({
        where: {
          userId,
          contentId: firstContentId
        }
      });

      if (!quizProgress) {
        await prisma.userReport.create({
          data: {
            id: `progress-${nanoid(16)}`,
            userId,
            courseId,
            contentId: firstContentId,
            contentDone: false,
            quizAttempted: true,
          }
        });
      }

    } else {
      for (const contentId of contents) {
        const existing = await prisma.userReport.findUnique({
          where: {
            userId_contentId: {
              userId,
              contentId,
            },
          },
        });

        if (existing) continue;

        await prisma.userReport.create({
          data: {
            id: `progress-${nanoid(16)}`, // Generate ID di sini
            userId,
            courseId,
            contentId,
            contentDone: true,
            contentDoneAt: new Date(),
          }
        });
      }
    }

  } catch (error) {
    console.error('Error adding progress:', error);
    throw error;
  }
}


  async updateProgress(userId, courseId, quizScore) {
    try {
      const course = await prisma.courses.findUnique({
        where: {
          id: courseId
        }
      });

      if (!course) throw new NotFoundError('Course tidak ditemukan');

      const quizContent = await prisma.contents.findFirst({
        where: {
          courseId,
          title: 'Final Exam'
        }
      });

      const quizContentId = quizContent.id;

      const quizReport = await prisma.userReport.findFirst({
        where: {
          userId: userId,
          courseId,
          contentId: quizContentId
        }
      });

      if (!quizReport) {
        throw new NotFoundError('Progress quiz tidak ditemukan')
      }

      const updateData = {
        contentDone: true,
        quizScore,
        quizPassed: false,
        quizAttemptedAt: new Date(),
      };

      if (quizScore >= 70) {
        updateData.quizPassed = true;
      }

      await prisma.userReport.update({
        where: {
          userId_contentId: {
            userId,
            contentId: quizContentId,
          },
        },
        data: updateData
      });
    } catch (error) {
      throw error;
    }
  }

  async calculateProgress(userId, courseId) {
    try {
      const totalContents = await prisma.contents.count({
        where: { courseId: courseId }
      });

      const completedContents = await prisma.userReport.count({
        where: {
          courseId: courseId,
          userId: userId,
          contentDone: true
        }
      });

      const progress = Math.round((completedContents/totalContents) * 100);

      return progress;
    } catch (error) {
      throw error;
    }
  }

  async checkProgress(userId, courseId, contentId) {
    try {
      const res = await prisma.userReport.findFirst({
        where: {
          userId,
          courseId,
          contentId
        }
      });
      return !!res;
    } catch (error) {
      throw error;
    }
  }

  async getProgress(userId, courseId) {
    try {
      const course = await prisma.courses.findUnique({
        where: {
          id: courseId
        }
      });

      if (!course) throw new NotFoundError('Course tidak ditemukan');

      const contents = await prisma.contents.findMany({
        where: {
          courseId
        }
      });
      const contentsCount = contents.length;

      const completedContents = await prisma.userReport.findMany({
        where: {
          userId,
          courseId,
          contentDone: true
        }
      });
      const completedContentsCount = completedContents.length

      return Math.round((completedContentsCount/contentsCount) * 100);
    } catch (error) {
      throw error;
    }
  }

  async addMinutes(userId, minutes) {
    try {
      await prisma.user.update({
        where: {
          id: userId
        },
        data: {
          totalMinutes: {
            increment: minutes
          }
        }
      });
    } catch (error) {
      throw error;
    }
  }

  async addDay(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) throw new Error('User tidak ditemukan');

      const today = startOfDay(new Date());
      const yesterday = subDays(today, 1);
      const lastTracked = user.lastTracked ? startOfDay(user.lastTracked) : null;

      // Sudah mencatat hari ini → jangan update
      if (lastTracked && isSameDay(lastTracked, today)) return;

      let newStreak = 1;

      if (lastTracked) {
        if (isSameDay(lastTracked, yesterday)) {
          newStreak = user.dayStreak + 1; // Lanjut streak
        } else if (lastTracked < yesterday) {
          newStreak = 1; // Reset streak jika sudah lama tidak mencatat
        }
      }

      await prisma.user.update({
        where: { id: userId },
        data: {
          totalDays: { increment: 1 },
          dayStreak: newStreak,
          lastTracked: today,
        },
      });
    } catch (error) {
      throw error;
    }
  }
}

export default UserReportsService;