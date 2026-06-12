import CoursesService from "../../../services/mongodb/courses/CoursesService";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../../utils/responseHandler";

const coursesService = new CoursesService();

export async function GET(req) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;

    const courses = await coursesService.getEnrolledCourse(userId);

    return createResponse('success', {
      data: {
        courses
      }
    });
  } catch (error) {
    return handleError(error);
  }
}