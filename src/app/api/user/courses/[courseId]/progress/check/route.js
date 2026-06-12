import UserReportsService from "../../../../../../services/mongodb/user_reports/UserReportsService";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../../../../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../../../../../utils/responseHandler";

const userReportsService = new UserReportsService();

export async function GET(req, { params }) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;
    const { courseId } = await params;
    const { searchParams } = new URL(req.url);
    const contentId = searchParams.get('contentId');

    const progressCheck = await userReportsService.checkProgress(userId, courseId, contentId);

    return createResponse('success', {
      data: {
        progressCheck
      }
    });
  } catch (error) {
    return handleError(error);
  }
}

