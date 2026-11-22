import OpenAI from "openai";
import { Router, type Request, type Response } from "express";
import { BASE_PROMPT, getSystemPrompt } from "../prompts/utils/prompt";
import { basePrompt as nodeBasePrompt } from "../prompts/nodeTemplate";
import { basePrompt as reactBasePrompt } from "../prompts/reactTemplate";
import { basePrompt as nextBasePrompt } from "../prompts/nextTemplate";

const router:Router = Router();

const openAi = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.openai.com/v1",
});

const buildMessages = (prompts: string[], userPrompt: string) => [
  ...prompts.map((content) => ({ role: "user" as const, content })),
  { role: "user" as const, content: userPrompt },
];

const postPromptToOpenAI = async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;

    const response = await openAi.chat.completions.create({
      model: process.env.OPEN_API_MODEL || "gpt-6-luna",
      max_completion_tokens: 100,
      messages: [
        {
          role: "system",
          content:
            "Return exactly one of: node, react, or nextjs. Choose nextjs when the user explicitly requests Next.js or a Next.js app. Choose node for backend or CLI projects, and react for Vite React projects. Do not return anything extra.",
        },
        {
          role: "user",
          content: prompt as string,
        },
      ],
    });

    const answer = response.choices[0]?.message?.content?.trim().toLowerCase();

    const wrap = (t: string) =>
      `Here is an artifact that contains all files of the project visible to you.\nConsider the contents of ALL files in the project.\n\n${t}\n\nHere is a list of files that exist on the file system but are not being shown to you:\n\n  - .gitignore\n  - package-lock.json\n`;

    if (answer === "react") {
      return res.json({
        success: true,
        messages: buildMessages([BASE_PROMPT, wrap(reactBasePrompt)], prompt),
        uiPrompts: [reactBasePrompt],
      });
    }

    if (answer === "nextjs") {
      return res.json({
        success: true,
        messages: buildMessages([BASE_PROMPT, wrap(nextBasePrompt)], prompt),
        uiPrompts: [nextBasePrompt],
      });
    }

    if (answer === "node") {
      return res.json({
        success: true,
        messages: buildMessages([wrap(nodeBasePrompt)], prompt),
        uiPrompts: [nodeBasePrompt],
      });
    }

    res
      .status(422)
      .json({ success: false, error: "Invalid response from OpenAI API" });
  } catch (error) {
    console.error("Error in /template route:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};

const startChatWithOpenAI = async (req: Request, res: Response) => {
  const { messages } = req.body;

  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const stream = await openAi.chat.completions.create(
      {
        model: process.env.OPEN_API_MODEL || "gpt-6-luna",
        stream: true,
        messages: [{ role: "system", content: getSystemPrompt() }, ...messages],
      },
      { signal: controller.signal },
    );

    res.status(200);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    let finishReason: string | null = null;
    let wroteAnything = false;

    for await (const chunk of stream) {
      const choice = chunk.choices[0];
      const delta = choice?.delta?.content;
      if (delta) {
        wroteAnything = true;
        res.write(delta);
      }
      if (choice?.finish_reason) finishReason = choice.finish_reason;
    }

    if (finishReason === "length") {
      res.write(wroteAnything ? "\n<!--TRUNCATED-->" : "\n<!--ERROR-->");
    }
    res.end();
  } catch (error) {
    if (controller.signal.aborted) return;
    console.error("Error in /chat route:", error);

    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" });
    } else {
      res.write("\n<!--ERROR-->");
      res.end();
    }
  }
};

router.post("/template", postPromptToOpenAI);
router.post("/chat", startChatWithOpenAI);

export default router;
