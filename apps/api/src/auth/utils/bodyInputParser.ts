import { type Request } from "express";
import {z} from "zod";

export class ValidatorError extends Error {
  public errors: Record<string,string[] | undefined>;

  constructor(errors: Record<string,string[] | undefined>) {
    super("Validation error");
    this.name = "ValidatorError";
    this.errors = errors;
  }
}

export const parseBodyInput = <T extends z.ZodTypeAny>(schema: T, req: Request): z.infer<T> => {
  const parsedData = schema.safeParse(req.body?? {});

  if (!parsedData.success) {
    throw new Error("Invalid input data");
  }

  return parsedData.data;
};
