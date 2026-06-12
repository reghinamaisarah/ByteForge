import EnrollmentsService from "../../../../../services/mongodb/enrollments/EnrollmentsService";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../../../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../../../../utils/responseHandler";

const enrollmentsService = new EnrollmentsService();

export async function POST(req, { params }) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;
    
    const { courseId } = await params;

    await enrollmentsService.verifyDoubleCourseEnroll(userId, courseId);
    await enrollmentsService.verifyPremiumCourseEnroll(userId, courseId);
    await enrollmentsService.enroll(userId, courseId);
    await enrollmentsService.trackAccess(userId, courseId);

    return createResponse('success', {
      message: 'Enrollment berhasil'
    }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(req, { params }) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;
    
    const { courseId } = await params;

    const isEnroll = await enrollmentsService.isEnroll(userId, courseId);
    console.log('isEnroll', isEnroll)

    return createResponse('success', {
      isEnroll
    });
  } catch (error) {
    return handleError(error);
  }
}