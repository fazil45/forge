import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const createPasswordHash = async (password: string): Promise<string> => {
  if (!password) throw new Error("Password is required to hash");
  const saltRounds = 10;
  const hashed = await bcrypt.hash(password, saltRounds);
  return hashed;
};

export const compareHashedPassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  if (!password || !hashedPassword)
    throw new Error(
      "Both password and hashed password are required for comparison",
    );
  return await bcrypt.compare(password, hashedPassword);
};

export const generateToken = (userId: string): string => {
  if (!userId) throw new Error("User ID is required to generate a token");
  const secretKey = process.env.JWT_SECRET || "default_secret_key";
  const token = jwt.sign({ userId }, secretKey, { expiresIn: "1h" });
  return token;
};

export const verifyToken = (token: string): { userId: string } | null => {
  if (!token) return null;
  const secretKey = process.env.JWT_SECRET || "default_secret_key";
  if (!secretKey) {
    console.error("JWT secret key is not defined in environment variables.");
    return null;
  }
  try {
    const decoded = jwt.verify(token, secretKey) as { userId: string };
    if (!decoded || !decoded.userId) return null;
    return decoded.userId ? { userId: decoded.userId } : null;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
};
