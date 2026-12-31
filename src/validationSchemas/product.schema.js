import { z } from "zod";
import { unitEnum } from "../shared/units/unit.schema.js";


export const createProductSchema = z.object({
  name: z
    .string({
      error: (issue) => issue.input == null ? "Product name is required" : "Product name must be a string",
    })
    .min(1, "Product name cannot be empty")
    .max(255, "Product name is too long"),
  price: z.number({
      error: (issue) => issue.input == null ? "Price is required" : "Price must be a number",
    })
    .positive("Price must be greater than 0"),
  quantity: z.number({
      error: (issue) => issue.input == null ? "Quantity is required" : "Quantity must be a number",
    })
    .nonnegative("Quantity cannot be negative"),
  unit: unitEnum.default("kg"),
  categoryId: z
    .string({ error: "Category ID must be a string" })
    .uuid("Category ID must be a valid UUID")
    .nullish(),
  avgWeightGrams: z.number()
    .positive().
    optional(),
  avgVolumeMl:  z
    .coerce.number()
    .positive().
    optional(),
});

export const validateIdSchema = (name = "id") => z.object({
  [name]: z.string({
    error: (issue) => issue.input == null ? "ID is required" : "ID must be a string",
  }).uuid("Invalid ID format"),
});

export const updateProductSchema = z.object({
  name: z
    .string({ error: "Product name must be a string" })
    .min(1, "Product name cannot be empty")
    .optional(),
  price: z
    .number({ error: "Price must be a number" })
    .positive("Price must be greater than 0")
    .optional(),
  quantity: z
    .number({ error: "Quantity must be a number" })
    .nonnegative("Quantity cannot be negative")
    .optional(),
  unit: unitEnum.optional(),
  categoryId: z
    .string({ error: "Category ID must be a string" })
    .uuid("Category ID must be a valid UUID")
    .nullish(),
  avgWeightGrams: z
    .number()
    .positive().
    optional(),
  avgVolumeMl:  z
    .number()
    .positive().
    optional(),
});