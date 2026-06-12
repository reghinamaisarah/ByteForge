import { PrismaClient } from '@prisma/client';
import { nanoid } from 'nanoid';
import { extractPublicId, destroyImageFile } from '../../../utils/cloudinaryHandler';
import InvariantError from '@/app/exceptions/InvariantError';
import NotFoundError from '@/app/exceptions/NotFoundError';

const prisma = new PrismaClient();

class CoursesService {
  async addCourse({ title, description, language, thumbnail, banner, tier,  }) {
    const id = `course-${nanoid(16)}`;
    const createdAt = new Date();
    const updatedAt = createdAt;
    const duration = 0;
    
    const result = await prisma.courses.create({
      data: {
        id,
        title,
        thumbnail,
        banner,
        description,
        language,
        duration,
        tier,
        createdAt,
        updatedAt,
      },
    });

    if (!result) {
      throw new InvariantError('Course gagal ditambahkan');
    }

    return result.id;
  }

  async getCourses() {
    const result = await prisma.courses.findMany();

    return result.map((course) => ({
      id: course.id,
      title: course.title,
      thumbnail: course.thumbnail,
      banner: course.banner,
      description: course.description,
      language: course.language,
      duration: course.duration,
      tier: course.tier,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
    }));
  }

  async getCourseById(id) {    
    const course = await prisma.courses.findUnique({
      where: { id },
      include: {
        contents: true, // Mengambil semua konten yang memiliki courseId yang sama
      },
    });
  
    if (!course) {
      throw new NotFoundError('Course tidak ditemukan');
    }
  
    // Mengelompokkan contents berdasarkan title
    const groupedContents = course.contents.reduce((groupedByTitle, content) => {
      const title = content.title;
  
      // Jika grup untuk title ini belum ada, buat grup baru
      if (!groupedByTitle[title]) {
        groupedByTitle[title] = [];
      }
  
      // Tambahkan content ke dalam grup berdasarkan title
      groupedByTitle[title].push({
        id: content.id,
        courseId: content.courseId,
        title: content.title,
        subtitle: content.subtitle,
        body: content.body,
        type: content.type,
        order: content.order,
        videoUrl: content.videoUrl,
        duration: content.duration
      });
  
      return groupedByTitle;
    }, {});
  
    return {
      id: course.id,
      title: course.title,
      thumbnail: course.thumbnail,
      banner: course.banner,
      description: course.description,
      language: course.language,
      duration: course.duration,
      tier: course.tier,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
      contents: groupedContents,
    };
  }
  
  async editCourseById(id, { title, description, language, thumbnail, banner, difficulty, tier }) {
    const course = await prisma.courses.findUnique({
      where: {
        id,
      }
    });
  
    if (!course || course.id !== id) {
      throw new NotFoundError('course gagal dihapus. Id tidak ditemukan');
    }

    const updatedAt = new Date();

    await prisma.courses.update({
      where: { id },
      data: {
        title,
        description,
        language,
        thumbnail,
        banner,
        difficulty,
        tier,
        updatedAt,
      },
    });
  }

  async deleteCourseById(id) {
    const course = await prisma.courses.findUnique({
      where: {
        id,
      }
    });
  
    if (!course || course.id !== id) {
      throw new NotFoundError('course gagal dihapus. Id tidak ditemukan');
    }

    const thumbnailPublicId = await extractPublicId(course.thumbnail);
    const bannerPublicId = await extractPublicId(course.banner);
    
    if (thumbnailPublicId) await destroyImageFile(thumbnailPublicId)
    if (bannerPublicId) await destroyImageFile(bannerPublicId)
    
    await prisma.courses.delete({
      where: {
        id,
      }
    });

    await prisma.contents.deleteMany({
      where: {
        courseId: id
      }
    });
  }

  async upadateDuration(id) {
    const contents = await prisma.contents.findMany({
      where: {
        courseId: id
      }
    });
  
    // Hitung total durasi
    const totalDuration = contents.reduce((total, content) => {
      return total + (content.duration || 0); // fallback ke 0 kalau null/undefined
    }, 0);
  
    // Update field duration pada course
    await prisma.courses.update({
      where: { id },
      data: { duration: totalDuration }
    });
  }

  async getEnrolledCourse(userId) {
    try {
      const courses = await prisma.courses.findMany({
        where: {
          enrollments: {
            some: {
              userId
            }
          }
        }
      });
      return courses;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}

export default CoursesService;
