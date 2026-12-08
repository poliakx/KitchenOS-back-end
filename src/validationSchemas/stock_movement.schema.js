import { z } from "zod";

export const createStockMovementSchema = z.object({
  productId: z
    .string({
      error: (issue) => issue.input == null ? "Product ID is required" : "Product ID must be a string",
    })
    .uuid("Product ID must be a valid UUID"),
  type: z.enum(["in", "out", "adjustment"], {
      error: (issue) => issue.input == null ? "Movement type is required" : "Movement type must be one of: in, out, adjustment",
    }),
  quantity: z.coerce
    // .coerce turns a missing value into NaN before this runs, so "missing" and "not a number" can't be told apart
    .number({ error: "Quantity is required and must be a number" })
    .positive("Quantity must be greater than 0"),
  note: z
    .string({ error: "Note must be a string" })
    .trim()
    .max(500, "Note cannot exceed 500 characters")
    .optional(),
});

export const stockMovementParamsSchema = z.object({
  productId: z
    .string({
      error: (issue) => issue.input == null ? "Product ID is required" : "Product ID must be a string",
    })
    .uuid("Product ID must be a valid UUID"),
});

export const stockMovementHistoryQuerySchema = z.object({
  limit: z.coerce
    .number({ error: "Limit must be a number" })
    .int("Limit must be an integer")
    .positive("Limit must be greater than 0")
    .max(100, "Limit cannot exceed 100")
    .default(20),
  offset: z.coerce
    .number({ error: "Offset must be a number" })
    .int("Offset must be an integer")
    .min(0, "Offset cannot be negative")
    .default(0),
});
