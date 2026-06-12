import { z } from "zod";

export const PaymentPayloadSchema = z.object({
  price: z.number(),
  quantity: z.number()
});