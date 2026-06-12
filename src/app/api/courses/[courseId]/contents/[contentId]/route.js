import ContentsService from "../../../../../services/mongodb/contents/ContentsService";
import CoursesService from "../../../../../services/mongodb/courses/CoursesService";
import ContentValidator from "../../../../../validator/contents";
import { createResponse, handleError } from "../../../../../utils/responseHandler";

const contentsService = new ContentsService();
const coursesService = new CoursesService();

export async function GET(req, { params }) {
  try {
    const { courseId, contentId } = await params;
    
    const content = await contentsService.getCourseById(courseId, contentId);

    return createResponse('success', {
      data: {
        content
      }
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req, { params }) {
  try {
    const payload = await req.json();
    ContentValidator.validateContentPayload(payload);

    const { courseId, contentId } = await params;

    await contentsService.editContentById(courseId, contentId, payload);
    
    await coursesService.upadateDuration(courseId);

    return createResponse('success', {
      message: 'Content berhasil diperbarui'
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req, { params }) {
  try {
    const { courseId, contentId } = await params;
    
    await contentsService.deleteContentById(courseId, contentId);
    
    await coursesService.upadateDuration(courseId);

    return createResponse('success', {
      message: 'Content berhasil dihapus'
    });
  } catch (error) {
    return handleError(error);
  }
}