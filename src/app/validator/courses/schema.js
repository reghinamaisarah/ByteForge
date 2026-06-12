import { z } from "zod";

export const CoursePayloadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  language: z.string().min(1, "Language is required"),
  tier: z.number().int().min(0).max(1),
});
