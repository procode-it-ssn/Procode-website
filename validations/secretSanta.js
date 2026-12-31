import { z } from "zod";

// Mirrors the auth backend's POST /signup rules so most mistakes are caught before the request.
export const secretSantaSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your full name")
    .max(200, "Name is too long"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[^\s@]+@ssn\.edu\.in$/, "Use your @ssn.edu.in email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter exactly 10 digits, without +91, spaces or dashes"),
});
