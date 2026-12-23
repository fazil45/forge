import { Router, type Request, type Response } from "express";
import { db } from "@repo/db";
import { randomName } from "./utils/randomName";
import { authMiddleware } from "../middlewares/authMiddleware";

export const router: Router = Router();

export const createProject = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ success: false, message: "Unauthorized" });
    }
    const templateValue = req.body.template;
    const template =
      typeof templateValue === "string"
        ? templateValue
        : Array.isArray(templateValue)
          ? (templateValue.find((item) => typeof item === "string") ?? "")
          : "";

    if (!template) {
      return res
        .status(400)
        .json({ success: false, message: "Template is required" });
    }

    const project = await db.orm.public.Project.create({
      name: randomName(),
      template: template,
      userId: userId,
      files: {},
      status: "GENERATING",
    });

    if (!project) {
      return res
        .status(500)
        .json({ success: false, message: "Failed to create project" });
    }

    res.json({
      success: true,
      message: "Project created successfully",
      projectId: project.id,
      projectName: project.name,
    });
  } catch (error) {
    console.error("Error during project creation:", error);
    console.error("Create project failed:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const saveAIResponseInDatabase = async (req: Request, res: Response) => {
  try {
    const { projectId, data, status } = req.body;
    if (!projectId || !data || !status) {
      return res.status(400).json({
        success: false,
        message: "Project ID, prompt, and response are required",
      });
    }

    const updateResponse = await db.orm.public.Project.where({
      id: projectId,
    }).update({ files: data, status: status });

    res.json({
      success: true,
      message: "AI response saved successfully",
      updatedResponse: updateResponse,
    });
  } catch (error) {
    console.error("Error saving AI response in database:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const projectId = req.params["projectId"] as string;
    if (!projectId) {
      return res
        .status(400)
        .json({ success: false, message: "Project ID is required" });
    }

    const project = await db.orm.public.Project.first({
      id: projectId,
    });

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    res.json({
      success: true,
      project: project,
    });
  } catch (error) {
    console.error("Error fetching project by ID:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getProjects = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ success: false, message: "Unauthorized" });
    }
    const projects = await db.orm.public.Project.where({ userId })
      .orderBy((project) => project.updatedAt.desc())
      .all();

    res.json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getProjectDataById = async (req: Request, res: Response) => {
  try {
    const projectId = req.params["projectId"] as string;
    if (!projectId) {
      return res
        .status(400)
        .json({ success: false, message: "Project ID is required" });
    }

    const project = await db.orm.public.Project.first({
      id: projectId,
    });

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    const prompt =
      typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
    if (prompt) {
      await db.orm.public.Message.create({
        content: prompt,
        projectId: projectId,
        role: "USER",
      });
    }

    const messages = await db.orm.public.Message.where({ projectId })
      .orderBy((message) => message.createdAt.asc())
      .all();

    return res.json({
      success: true,
      project,
      messages,
    });
  } catch (error) {
    console.error("Error fetching project data:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

router.use(authMiddleware);
router.post("/create", createProject);
router.post("/save-ai-response", saveAIResponseInDatabase);
router.get("/", getProjects);
router.get("/:projectId", getProjectById);
router.post("/:projectId/data", getProjectDataById);

export default router;
