import QuizService from "../../../../services/mongodb/quiz/QuizService";
import QuizValidator from "../../../../validator/quiz";
import { createResponse, handleError } from "../../../../utils/responseHandler";

const quizService = new QuizService();

export async function POST(req, { params }) {
  try {
    const payload = await req.json();
    QuizValidator.validatePostQuizPayload(payload);

    const { courseId } = await params;
    const quiz = await quizService.addQuestions(payload, courseId);

    return createResponse('success', {
      message: 'Berhasil menambahkan quiz',
      quiz,
    }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(req, { params }) {
  try {
    const { courseId } = await params;

    const quiz = await quizService.getQuestions(courseId);

    return createResponse('success', {
      data: {
        quiz
      }
    });
  } catch (error) {
    return handleError(error);
  }
}