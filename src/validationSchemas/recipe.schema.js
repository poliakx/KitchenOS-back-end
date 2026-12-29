import { z } from "zod";

const lookingForDublikats = (val) => {
    const ids = val.map((ingredients) => ingredients.productId)
    return new Set(ids).size === val.length
  }

const ingredientSchema = z.object({
  productId: z
    .string({
      error: (issue) => issue.input == null ? "Product ID is required" : "Product ID must be a string",
    })
    .uuid("Product ID must be a valid UUID"),
  quantity: z
    .number({
      error: (issue) => issue.input == null ? "Ingredient quantity is required" : "Ingredient quantity must be a number",
    })
    .positive("Ingredient quantity must be greater than 0"),
});

const unitEnum = z.enum(["kg", "l", "pcs"], {
   error: (issue) => issue.input === undefined ? "Unit is required" : `Unit must be one of the ${issue.values.join(", ")}`
})

export const createRecipeSchema = z.object({
  name: z
    .string({
      error: (issue) => issue.input == null ? "Recipe name is required" : "Recipe name must be a string",
    })
    .min(1, "Recipe name cannot be empty")
    .max(255, "Recipe name is too long"),
  instructions: z
    .string({ error: "Instructions must be a string" })
    .optional(),
  yieldWeight: z.coerce
    .number({ error: "Yield weight must be a number" })
    .positive("Yield weight must be greater than 0")
    .optional(),
  yieldUnit: unitEnum.optional(),
  salePrice: z.coerce
    .number({ error: "Sale price must be a number" })
    .positive("Sale price must be greater than 0")
    .optional(),
  portionWeight: z.coerce
    .number({ error: "Portion weight must be a number" })
    .positive("Portion weight must be greater than 0")
    .optional(),
  photoUrl: z
    .string({ error: "Photo URL must be a string" })
    .url("Photo URL must be a valid URL")
    .optional(),
  categoryId: z
    .string({ error: "Category ID must be a string" })
    .uuid("Category ID must be a valid UUID")
    .optional(),
  ingredients: z
    .array(ingredientSchema, {
      error: (issue) => issue.input == null ? "Ingredients are required" : "Ingredients must be an array",
    })
    .min(1, "A recipe needs at least one ingredient")
    .refine(lookingForDublikats, { error: "Each product can only be used once per recipe" }),
});

export const updateRecipeSchema = z.object({
  name: z
    .string({ error: "Recipe name must be a string" })
    .min(1, "Recipe name cannot be empty")
    .max(255, "Recipe name is too long")
    .optional(),
  instructions: z
    .string({ error: "Instructions must be a string" })
    .optional(),
  yieldWeight: z.coerce
    .number({ error: "Yield weight must be a number" })
    .positive("Yield weight must be greater than 0")
    .optional(),
  yieldUnit: unitEnum.optional(),
  salePrice: z.coerce
    .number({ error: "Sale price must be a number" })
    .positive("Sale price must be greater than 0")
    .optional(),
  portionWeight: z.coerce
    .number({ error: "Portion weight must be a number" })
    .positive("Portion weight must be greater than 0")
    .optional(),
  photoUrl: z
    .string({ error: "Photo URL must be a string" })
    .url("Photo URL must be a valid URL")
    .optional(),
  categoryId: z
    .string({ error: "Category ID must be a string" })
    .uuid("Category ID must be a valid UUID")
    .optional(),
  ingredients: z
  .array(ingredientSchema, { error: "Ingredients must be a non-empty array" })
  .min(1, "A recipe needs at least one ingredient")
  .refine(lookingForDublikats, { error: "Each product can only be used once per recipe" })
  .optional(),
});

export const recipeIdParamSchema = z.object({
  id: z
    .string({
      error: (issue) => issue.input == null ? "Recipe ID is required" : "Recipe ID must be a string",
    })
    .uuid("Invalid recipe ID format"),
});

export const recipeQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  categoryId: z
    .string({ error: "Category ID must be a string" })
    .uuid("Category ID must be a valid UUID")
    .optional(),
});
