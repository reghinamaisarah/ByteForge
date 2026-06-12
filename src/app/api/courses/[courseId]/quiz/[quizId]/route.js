import QuizService from "../../../../../services/mongodb/quiz/QuizService";
import QuizValidator from "../../../../../validator/quiz";
import { createResponse, handleError } from "../../../../../utils/responseHandler";

const quizService = new QuizService();

export async function PUT(req, { params }) {
  try {
    const payload = await req.json();
    QuizValidator.validatePutQuizPayload(payload);

    const { quizId } = await params;

    await quizService.editQuestion(payload, quizId);

    return createResponse('success', {
      message: 'Berhasil mengedit pertanyaan quiz'
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req, { params }) {
  try {
    const { quizId } = await params;

    await quizService.deleteQuestion(quizId);

    return createResponse('success', {
      message: 'Berhasil menghapus pertnyaan quiz'
    });
  } catch (error) {
    return handleError(error);
  }
}