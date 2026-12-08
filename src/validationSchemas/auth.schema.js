import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string({
      error: (issue) => issue.input == null ? "Name is required" : "Name must be a string"
    })
    .trim()
    .min(2, "Name must be at least 2 characters"),

  email: z
    .string({
      error: (issue) => issue.input == null ? "Email is required" : "Email must be a string"
    })
    .trim()
    .email("Invalid type of email"),

  password: z
    .string({
      error: (issue) => issue.input == null ? "Password is required" : "Password must be a string"
    })
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must include at least one uppercase letter")
    .regex(/[a-z]/, "Must include at least one lowercase letter")
    .regex(/[0-9]/, "Must include at least one number"),

  organizationName: z
    .string({
     error: (issue) => issue.input == null ? "Organization name is required" : "Organization name must be a string"
    })
    .trim()
    .min(2, "Organization name must be at least 2 characters"),
});

export const loginSchema = z.object({
  email: z
    .string({
      error: (issue) => issue.input == null ? "Email is required" : "Email must be a string"
    })
    .trim()
    .email("Invalid type of email"),

  password: z
    .string({
      error: (issue) => issue.input == null ? "Password is required" : "Password must be a string"
    })
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must include at least one uppercase letter")
    .regex(/[a-z]/, "Must include at least one lowercase letter")
    .regex(/[0-9]/, "Must include at least one number"),
});