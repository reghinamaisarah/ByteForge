import UserReportsService from "../../services/mongodb/user_reports/UserReportsService";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../utils/responseHandler";

const userReportsService = new UserReportsService();

export async function GET(req, { params }) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;

    const user = await userReportsService.getUser(userId);

    return createResponse('success', {
      data: user
    });
  } catch (error) {
    return handleError(error);
  }
}