import UserReportsService from "../../../../../services/mongodb/user_reports/UserReportsService";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../../../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../../../../utils/responseHandler";

const userReportsService = new UserReportsService();

export async function POST(req, { params }) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;
    const { courseId } = await params;
    const payload = await req.json();

    const contents = payload.contentIds;

    await userReportsService.addProgress(userId, courseId, contents);

    return createResponse('success', {
      message: 'Progress berhasil ditambahkan'
    }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req, { params }) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;
    const { courseId } = await params;
    const { quizScore } = await req.json();

    await userReportsService.updateProgress(userId, courseId, quizScore);

    return createResponse('success', {
      message: 'Berhasil mengupdate nilai quiz'
    });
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

    const progress = await userReportsService.getProgress(userId, courseId);

    return createResponse('success', {
      data: {
        progress
      }
    });
  } catch (error) {
    return handleError(error);
  }
}
