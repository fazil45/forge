import axios from "axios";
import { create } from "zustand";
import { BACKEND_URL } from "../utils/imports";

export type ProjectStatus = "GENERATING" | "DONE" | "FAILED";

export type Project = {
    id: string;
    name: string;
    template: string;
    files: unknown;
    status: ProjectStatus;
    createdAt: string;
    updatedAt: string;
};

type ProjectState = {
    projectId: string | null;
    projects: Project[];
    activeProject: Project | null;
    setProjectId: (id: string | null) => void;
    fetchProjects: () => Promise<void>;
    fetchProject: (projectId: string) => Promise<Project | null>;
    createProject: (uiPrompts: string[]) => Promise<string | null>;
    updateProject: (projectId: string, data: unknown, status: ProjectStatus) => Promise<void>;
};

export const useProjectStore = create<ProjectState>((set) => ({
    projectId: null,
    projects: [],
    activeProject: null,
    setProjectId: (id) => set({ projectId: id }),
    fetchProjects: async () => {
        try {
            const response = await axios.get(`${BACKEND_URL}/projects`);
            if (response.data.success) {
                set({ projects: response.data.projects as Project[] });
            }
        } catch (error) {
            console.error("Error fetching projects:", error);
        }
    },
    fetchProject: async (projectId) => {
        try {
            const response = await axios.get(`${BACKEND_URL}/projects/${projectId}`);
            if (response.data.success) {
                const project = response.data.project as Project;
                set({ activeProject: project, projectId: project.id });
                return project;
            }
        } catch (error) {
            console.error("Error fetching project:", error);
        }
        return null;
    },
    createProject: async (uiPrompts:string[]) => {
        try {
            const response = await axios.post(`${BACKEND_URL}/projects/create`,{
                template: uiPrompts[0] ?? "",
            });

            if(!response.data.success){
                console.error("Error creating project:", response.data.error);
                return null;
            }
            const projectId = response.data.projectId as string;
            set({ projectId, activeProject: null });
            return projectId;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error("Error creating project:", error.response?.data || error.message);
            } else {
                console.error("Error creating project:", error);
            }
            return null;
        }
    },
    updateProject: async (projectId: string, data: unknown, status: ProjectStatus) => {
        try {
            const response = await axios.post(`${BACKEND_URL}/projects/save-ai-response`, {
                projectId,
                data,
                status
            });

            console.log("Updated response",response)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error("Error updating project:", error.response?.data || error.message);
            } else {
                console.error("Error updating project:", error);
            }
        }
    }
    
}));