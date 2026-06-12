import UserReportsService from "../../../../services/mongodb/user_reports/UserReportsService";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../../../utils/responseHandler";

const userReportsService = new UserReportsService();

export async function PUT(req) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;

    await userReportsService.addDay(userId);

    return createResponse('success', {
      message: 'Berhasil menambahkan total hari user'
    });
  } catch (error) {
    return handleError(error);
  }
}