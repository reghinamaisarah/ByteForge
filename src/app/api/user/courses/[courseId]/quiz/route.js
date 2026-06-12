import QuizService from "../../../../../services/mongodb/quiz/QuizService";
import UserReportsService from "../../../../../services/mongodb/user_reports/UserReportsService";
import QuizValidator from "../../../../../validator/quiz";
import { getToken } from "next-auth/jwt";
import AuthorizationError from "../../../../../exceptions/AuthorizationError";
import { createResponse, handleError } from "../../../../../utils/responseHandler";

const quizService = new QuizService();
const userReportService = new UserReportsService();

export async function POST(req, { params }) {
  try {
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }
    const userId = decodedToken.sub;

    const { courseId } = await params;
    const payload = await req.json();
    const { answers } = payload;
    for (const answer of answers) {
      QuizValidator.validateQuizAnswerPayload(answer)
    }
    
    const score = await quizService.quizAssessment(answers, courseId);

    const passed = score >= 70;

    if (passed) {
      await userReportService.updateProgress(userId, courseId, score);
    }

    return createResponse('success', {
      data: {
        score,
        passed
      }
    });
  } catch (error) {
    return handleError(error);
  }
}