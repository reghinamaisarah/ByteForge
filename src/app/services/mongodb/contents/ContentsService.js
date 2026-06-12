import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";
import { readingTime } from "reading-time-estimator";
import InvariantError from "../../../exceptions/InvariantError";
import NotFoundError from "../../../exceptions/NotFoundError";

const prisma = new PrismaClient();

class ContentsService {
  async addContents(courseId, contentsPayload) {
    const insertedContentIds = [];

    for (const content of contentsPayload) {
      const { title, subtitle, body, videoUrl } = content;

      // Ambil order tertinggi berdasarkan title dan courseId
      const lastContent = await prisma.contents.findFirst({
        where: {
          courseId,
          title,
        },
        orderBy: {
          order: "desc",
        },
      });

      const highestOrder = lastContent?.order ?? 0;
      const order = highestOrder + 100;

      const estimatedTime = await readingTime(body, 5);
      const duration = estimatedTime.minutes;

      const id = `content-${nanoid(16)}`;

      const result = await prisma.contents.create({
        data: {
          id,
          title,
          subtitle,
          body,
          order,
          videoUrl,
          duration,
          courseId,
        },
      });

      console.log(result);

      if (!result) {
        throw new InvariantError("Gagal menambahkan salah satu konten");
      }

      insertedContentIds.push(result.id);
    }

    return insertedContentIds;
  }

  async getContents(courseId) {
    const result = await prisma.contents.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
    });
  
    // Kelompokkan berdasarkan title
    const groupedByTitle = {};
  
    result.forEach((content) => {
      const title = content.title;
      if (!groupedByTitle[title]) {
        groupedByTitle[title] = [];
      }
  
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
    });
  
    return groupedByTitle;
  }

  async getCourseById(courseId, contentId) {
    const content = await prisma.contents.findUnique({
      where: {
        id: contentId,
        courseId: courseId
      }
    });

    if (!content) {
      throw new NotFoundError('Content tidak ditemukan');
    }

    return {
      id: content.id,
      courseId: content.courseId,
      title: content.title,
      subtitle: content.subtitle,
      body: content.body,
      type: content.type,
      order: content.order,
      videoUrl: content.videoUrl,
      duration: content.duration
    };
  }

  async editContentById(courseId, contentId, { title, subtitle, body, type, order, videoUrl }) {
    const content = await prisma.contents.findUnique({
      where: {
        id: contentId
      }
    });

    if (!content || content.courseId !== courseId) {
      throw new NotFoundError('Gagal memperbarui content. Id tidak ditemukan');
    }

    const estimatedTime = readingTime(body, 20);
    const duration = estimatedTime.minutes;
    
    await prisma.contents.update({
      where: {
        id: contentId,
        courseId: courseId
      },
      data: {
        title, subtitle, body, type, order, videoUrl, duration
      }
    });
  }

  async deleteContentById(courseId, contentId) {
    const content = await prisma.contents.findUnique({
      where: {
        id: contentId,
      }
    });
  
    if (!content || content.courseId !== courseId) {
      throw new NotFoundError('Content gagal dihapus. Id tidak ditemukan');
    }
  
    await prisma.contents.delete({
      where: {
        id: contentId,
      }
    });
  }
}

export default ContentsService;