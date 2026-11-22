import { create } from "zustand";
import axios, { isAxiosError } from "axios";
import { BACKEND_URL } from "../utils/imports";
import { toast } from "sonner";
import { useProjectStore } from "./ProjectStore";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ChatResult = {
  text: string;
  truncated: boolean;
  errored: boolean;
};

type PromptStore = {
  message: string; // what the user typed
  setMessage: (prompt: string) => void;
  building: boolean;
  setBuilding: (building: boolean) => void;
  addChatMessages: (messages: ChatMessage[]) => void;
  chatMessages: ChatMessage[]; // returned by /template, sent to /chat
  uiPrompts: string[]; // starter files for the editor / WebContainer
  findTemplate: (prompt: string) => Promise<{ messages: ChatMessage[]; uiPrompts: string[]; } | null>;
  startChat: (
    messages: ChatMessage[],
    onChunk: (text: string) => void,
    signal?: AbortSignal,
  ) => Promise<ChatResult | null>;
};

const DEFAULT_ERROR = "Something went wrong. Please try again later.";

const showError = (error: unknown) => {
  if (axios.isCancel(error)) return; // user pressed stop, no toast
  if (isAxiosError(error)) {
    toast.error(error.response?.data?.error || DEFAULT_ERROR);
  } else {
    toast.error(DEFAULT_ERROR);
  }
};

export const usePromptStore = create<PromptStore>((set) => ({
  message: "",
  setMessage: (message) => set({ message }),

  building: false,
  setBuilding: (building) => set({ building }),
  addChatMessages: (messages) =>
    set((state) => ({ chatMessages: [...state.chatMessages, ...messages] })),

  chatMessages: [],
  uiPrompts: [],

  findTemplate: async (prompt) => {
    try {
      const { data } = await axios.post(`${BACKEND_URL}/template`, { prompt })

      if (!data.success) {
        toast.error(data.error || DEFAULT_ERROR);
        return null;
      }
      set({ chatMessages: data.messages, uiPrompts: data.uiPrompts });
      return { messages: data.messages as ChatMessage[], uiPrompts: data.uiPrompts as string[] };
    } catch (error) {
      showError(error);
      return null;
    }
  },

  startChat: async (messages, onChunk, signal) => {
    try {
      const res = await axios.post(
        `${BACKEND_URL}/chat`,
        { messages },
        {
          adapter: "fetch",
          responseType: "stream",
          signal,
        },
      );

      const reader = (res.data as ReadableStream<Uint8Array>).getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        full += text;
        onChunk(text);
      }

      return {
        text: full.replace("<!--TRUNCATED-->", "").replace("<!--ERROR-->", ""),
        truncated: full.includes("<!--TRUNCATED-->"),
        errored: full.includes("<!--ERROR-->"),
      };
    } catch (error) {
      showError(error);
      return null;
    }
  },
}));