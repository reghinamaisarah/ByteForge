import { z } from "zod";

export const SingleContentSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().min(1),
  body: z.string().min(1),
  order: z.number().int().min(0).optional(),
  videoUrl: z.string().url().optional(),
});

export const ContentPayloadSchema = z.array(SingleContentSchema);
