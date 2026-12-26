import express from "express";
import cors from "cors";
import CookieParser from "cookie-parser";
import llmRouter from "./llm/llm";
import authRouter from "./auth/auth";
import projectRouter from "./projects/project";

const app = express();

app.use(
  cors({
    origin: process.env.WEB_URL?.replace(/\/$/, "") || "http://localhost:3000",
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);
app.use(CookieParser());
app.use(express.json());

app.use("/api/v1", llmRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/projects", projectRouter);

export default app;
