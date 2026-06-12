import UserReportsService from "../../../../services/mongodb/user_reports/UserReportsService";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../../../utils/responseHandler";

const userReportsService = new UserReportsService();

export async function POST(req) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    
    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;
    const payload = await req.json();

    await userReportsService.addMinutes(userId, payload.minutes);

    return createResponse('success', {
      message: 'Berhasil menambahkan total waktu akses course'
    });
  } catch (error) {
    return handleError(error);
  }
}