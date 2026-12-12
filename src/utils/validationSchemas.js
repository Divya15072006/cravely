import { z } from 'zod';

// Sign In Schema
export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

// Create Account Schema
export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters)')
    .max(60, 'Name must be under 60 characters'),
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .regex(/[A-Za-z]/, 'Password must include at least one letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

// Checkout Delivery Schema (Indian phone format + street address)
export const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'Please enter the recipient’s full name'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => /^(\+91[\s-]?)?[6-9]\d{9}$/.test(val.replace(/\s+/g, '')),
      'Enter a valid 10-digit Indian mobile number (e.g., +91 98200 12345)'
    ),
  streetAddress: z
    .string()
    .trim()
    .min(8, 'Please enter a complete flat, building, and street address'),
  landmark: z.string().trim().max(100, 'Keep landmark under 100 characters').optional(),
});

// Helper to map Zod issues into a clean { fieldName: "Error message" } object
export function formatZodErrors(zodError) {
  const fieldErrors = {};
  for (const issue of zodError.issues) {
    const field = issue.path[0];
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}