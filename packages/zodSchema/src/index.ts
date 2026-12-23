import { z } from "zod";

export const SignUpSchema = z.object({
  name:z.string().min(1, "Name is required"),
  email: z.email(),
  password: z.string().min(8, "Minimum 8 characters required"),
});

export const SignInSchema = z.object({
  email: z.email(),
  password: z.string().min(8, "Minimum 8 characters required"),
});

