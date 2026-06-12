import { z } from "zod";

export const QuizPayloadSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).min(2),
  answer: z.array(z.string()).min(1),
})

export const QuizPayloadArraySchema = z.array(QuizPayloadSchema);

export const QuizAnswerPayloadSchema = z.object({
  quizId: z.string(),
  answer: z.array(z.string()).min(1)
});