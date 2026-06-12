import ContentsService from "../../../../services/mongodb/contents/ContentsService";
import CoursesService from "../../../../services/mongodb/courses/CoursesService";
import ContentValidator from "../../../../validator/contents";
import { createResponse, handleError } from "../../../../utils/responseHandler";

const contentsService = new ContentsService();
const coursesService = new CoursesService();

export async function POST(req, { params }) {
  try {
    const payload = await req.json();
    ContentValidator.validateContentPayload(payload);
    const { courseId } = await params;

    const contentId = await contentsService.addContents(courseId, payload);
    
    await coursesService.upadateDuration(courseId);

    return createResponse('success', {
      message: 'Content berhasil ditambahkan',
      data: {
        contentId
      }
    }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(req, { params }) {
  try {
    const { courseId } = await params;

    const contents = await contentsService.getContents(courseId);

    return createResponse('success', {
      data: {
        contents
      }
    });
  } catch (error) {
    return handleError(error);
  }
}