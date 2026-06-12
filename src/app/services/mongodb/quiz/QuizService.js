import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";
import InvariantError from "../../../exceptions/InvariantError";
import NotFoundError from "../../../exceptions/NotFoundError";
import { isEqual } from "lodash";

const prisma = new PrismaClient();

class QuizService {
  async addQuestions(questions, courseId) {
    try {
      const quizzes = questions.map((question) => ({
        id: `quiz-${nanoid(16)}`,
        question: question.question,
        options: question.options,
        answer: question.answer,
        courseId
      }));
  
      await prisma.quiz.createMany({ data: quizzes });
  
      // Ambil daftar quizId (karena kamu generate sendiri id-nya)
      const quizIds = quizzes.map((quiz) => quiz.id);
  
      return quizIds;
    } catch (error) {
      console.error(error);
      throw new InvariantError("Gagal menambahkan pertanyaan kuis");
    }
  }

  async getQuestions(courseId) {
    try {
      const quiz = await prisma.quiz.findMany({
        where: {
          courseId: courseId
        }
      });

      return quiz;
    } catch (error) {
      console.error(error);
      throw new InvariantError("Gagal mengambil quiz");
    }
  }

  async editQuestion(question, quizId) {
    const existing = await prisma.quiz.findUnique({ 
      where: { 
        id: quizId 
      } 
    });

    if (!existing) {
      throw new NotFoundError("Pertanyaan quiz tidak ditemukan");
    }
    
    try { 
      await prisma.quiz.update({
        where: {
          id: quizId
        },
        data: {
          question: question.question,
          options: question.options,
          answer: question.answer,
        }
      });
    } catch (error) {
      console.error(error);
      throw new InvariantError("Gagal mengedit pertanyaan quiz");
    }
  }

  async deleteQuestion(quizId) {
    const existing = await prisma.quiz.findUnique({ 
      where: { 
        id: quizId 
      } 
    });

    if (!existing) {
      throw new NotFoundError("Pertanyaan quiz tidak ditemukan");
    }
    try { 
      await prisma.quiz.delete({
        where: {
          id: quizId
        }
      });
    } catch (error) {
      console.log(error);
      throw new InvariantError("Gagal menghapus pertanyaan quiz");
    }
  }

  async quizAssessment(userAnswers, courseId) {
    try {
      const questions = await prisma.quiz.findMany({
        where: {
          courseId
        }
      });
      if (!questions) {
        throw new NotFoundError('Soal quiz tidak ditemukan');
      }

      let correctCount = 0

      for (const question of questions) {
        const userAnswer = userAnswers.find((answer) => answer.quizId === question.id);

        const correctAnswer = question.answer;
        const submittedAnswer = userAnswer.answer;

        const isCorrect = isEqual(
          [...correctAnswer].sort(),
          [...submittedAnswer].sort()
        );

        if (isCorrect) correctCount++;
      }

      const total = questions.length;
      const score = Math.round((correctCount/total)*100);

      return score;
    } catch (error) {
      throw error
    }
  }
}

export default QuizService;