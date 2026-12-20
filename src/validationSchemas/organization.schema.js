import { z } from "zod";

export const updateOrganizationSchema = z.object({
  name: z
    .string({
      error: (issue) => issue.input == null ? "Organization name is required" : "Organization name must be a string"
    })
    .trim()
    .min(1, "Organization name cannot be empty")
    .max(100, "Organization name is too long")
    .optional(),

  currency: z.enum(["PLN", "USD", "EUR"], {
    error: (issue) => issue.input == null ? "Currency  cannot be null" : "Currency must be one of: PLN, USD, EUR"}
  ).optional()
});
