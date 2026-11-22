import { type Request, type Response, type NextFunction } from "express";
import { verifyToken } from "../auth/utils/token";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = req.cookies.token;

  const verified = verifyToken(token);

  if(!verified) {
    return res.status(401).json({ message: "Unauthorized: Invalid or missing token" });
  }

  req.userId = verified.userId; // Attach the verified user info to the request object
  next(); // Proceed to the next middleware or route handler
};
