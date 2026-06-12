import InvariantError from "@/app/exceptions/InvariantError";
import { QuizPayloadArraySchema, QuizPayloadSchema, QuizAnswerPayloadSchema } from "./schema";

const QuizValidator = {
  validatePostQuizPayload: (payload) => {
    const validationResult = QuizPayloadArraySchema.safeParse(payload);

    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => `${issue.path}: ${issue.message}`);

      throw new InvariantError(errorMessages);
    }
  },

  validatePutQuizPayload: (payload) => {
    const validationResult = QuizPayloadSchema.safeParse(payload);
  
    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => `${issue.path}: ${issue.message}`);
  
      throw new InvariantError(errorMessages);
    }
  },

  validateQuizAnswerPayload: (payload) => {
    const validationResult = QuizAnswerPayloadSchema.safeParse(payload);
  
    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => `${issue.path}: ${issue.message}`);
  
      throw new InvariantError(errorMessages);
    }
  }
};

export default QuizValidator;