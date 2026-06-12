import InvariantError from "../../exceptions/InvariantError";
import { ContentPayloadSchema } from "./schema";

const ContentValidator = {
  validateContentPayload: (payload) => {
    const validationResult = ContentPayloadSchema.safeParse(payload);

    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => `${issue.path}: ${issue.message}`);

      throw new InvariantError(errorMessages);
    }
  },
}

export default ContentValidator;