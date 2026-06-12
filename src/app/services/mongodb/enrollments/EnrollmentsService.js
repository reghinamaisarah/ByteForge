import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";
import InvariantError from "../../../exceptions/InvariantError";
import NotFoundError from "../../../exceptions/NotFoundError";

const prisma = new PrismaClient();

class EnrollmentsService {
  async enroll(userId, courseId) {
    try {
      const id = `enroll-${nanoid(16)}`;
      const enrollmentDate = new Date();
  
      await prisma.enrollments.create({
        data: {
          id,
          enrollmentDate,
          user: {
            connect: { id: userId }  // ini akan mengisi `userId` secara otomatis
          },
          course: {
            connect: { id: courseId }
          }
        }
      });
    } catch (error) {
      console.error(error);
      throw new InvariantError('Enrollment gagal');
    }
  }

  async verifyDoubleCourseEnroll(userId, courseId) {
    try {
      const enrollment = await prisma.enrollments.findFirst({
        where: {
          userId,
          courseId,
        }
      });

      if (enrollment) {
        throw new InvariantError('User tidak bisa mendaftar pada course yang sama');
      }
    } catch (error) {
      throw error;
    }
  }

  async verifyPremiumCourseEnroll(userId, courseId) {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: userId
        }
      });

      const course = await prisma.courses.findUnique({
        where: {
          id: courseId
        }
      });

      if (user.subscriptionStatus !== 1 && course.tier === 1) {
        throw new InvariantError('User harus berlangganan untuk mendaftar course ini')
      }
    } catch (error) {
      throw error;
    }
  }

  async isEnroll(userId, courseId) {
    try {
      const enroll = await prisma.enrollments.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId,
          },
        }
      });
      return !!enroll
    } catch (error) {
      throw error
    }
  }

  async trackAccess(userId, courseId) {
    try {
      const course = await prisma.courses.findUnique({
        where: {
          id: courseId
        }
      });
      if (!course) throw new NotFoundError('Course tidak ditemukan');
      
      const now = new Date();

      await prisma.enrollments.update({
        where: {
          userId_courseId: {
            userId,
            courseId
          }
        },
        data: {
          lastAccessed: now
        }
      });
    } catch (error) {
      throw error;
    }
  }

  async getLastTracked(userId, courseId) {
    try {
      const course = await prisma.courses.findUnique({
        where: {
          id: courseId
        }
      });
      if (!course) throw new NotFoundError('Course tidak ditemukan');
      
      const enrollment = await prisma.enrollments.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId
          }
        }
      });
      if (!enrollment) throw new NotFoundError('User belum terdaftar pada course ini');
      
      const now = new Date();
      const diffMs = now.getTime() - enrollment.lastAccessed.getTime();
      const diffMinutes = Math.floor(diffMs / (1000 * 60));

      return diffMinutes;
    } catch (error) {
      throw error;
    }
  }
}

export default EnrollmentsService;