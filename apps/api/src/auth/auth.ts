import { Router, type Request, type Response } from "express";
import { parseBodyInput } from "./utils/bodyInputParser";
import { SignInSchema, SignUpSchema } from "../../../../packages/zodSchema/src";
import { createUser, getUserById, getUserByEmail } from "./utils/dbFunc";
import {
  compareHashedPassword,
  createPasswordHash,
  generateToken,
} from "./utils/token";
import { authMiddleware } from "../middlewares/authMiddleware";
const router: Router = Router();

const signup = async (req: Request, res: Response) => {
  try {
    const { name,email, password } = parseBodyInput(SignUpSchema, req);

    const user = await getUserByEmail(email);

    if (user) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    const HashedPassword = await createPasswordHash(password);

    const userCreated = await createUser(name, email, HashedPassword);

    if (!userCreated) {
      return res
        .status(500)
        .json({ success: false, message: "Failed to create user" });
    }

    res.json({
      success: true,
      message: "Signup successful",
      id: userCreated.id,
    });
  } catch (error) {
    console.error("Error during signup:", error);
    res.status(400).json({ message: "Invalid input data" });
  }
};

const signin = async (req: Request, res: Response) => {
  try {
    // const { email, password } = parseBodyInput(SignInSchema, req);
    const { email, password } = req.body;
    const userRecord = await getUserByEmail(email);

    if (!userRecord) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    }

    const comparePassword = await compareHashedPassword(
      password,
      userRecord.password,
    );


    if (!comparePassword) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(userRecord.id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 3600000, // 1 hour
    });

    res.json({
      success: true,
      message: "Signin successful",
      id: userRecord.id,
    });
  } catch (error) {
    console.error("Error during signin:", error);
    res.status(400).json({ message: "Invalid input data" });
  }
};

const signout = (req: Request, res: Response) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Signout successful" });
};

const me = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) {
    return res
      .status(401)
      .json({ success: false, message: "Not authenticated" });
  }

  const user = await getUserById(userId);

  if (!user) {
    return res
      .status(404)
      .json({ success: false, message: "Invalid credentials" });
  }

  res.json({ success: true, message: "Authenticated", user: user });
};

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/signout", signout);
router.get("/me", authMiddleware, me);

export default router;
