import InvariantError from "../../exceptions/InvariantError";
import { PaymentPayloadSchema } from "./schema";

const PaymentValidator = {
  validatePaymentPayload: (payload) => {
    const validationResult = PaymentPayloadSchema.safeParse(payload);

    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => `${issue.path}: ${issue.message}`);

      throw new InvariantError(errorMessages);
    }
  }
};

export default PaymentValidator;