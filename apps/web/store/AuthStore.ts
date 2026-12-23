import { create } from "zustand";
import { BACKEND_URL } from "../utils/imports";
import axios, { isAxiosError } from "axios";

const client = axios.create({ baseURL: BACKEND_URL, withCredentials: true });

type AuthState = {
  signin: (email: string, password: string) => Promise<any>;
  signup: (name: string, email: string, password: string) => Promise<any>;
  signout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  signin: async (email: string, password: string) => {
    try {
      const response = await client.post(
        "/auth/signin",
        { email, password },
        {
          withCredentials: true,
        },
      );

      return response.data;
    } catch (error) {
      console.error("Error signing in:", error);
      if (axios.isAxiosError(error)) {
        if (error.response) {
          console.error("Response data:", error.response.data);
          console.error("Response status:", error.response.status);
          console.error("Response headers:", error.response.headers);
        }
      }

      throw error;
    }
  },

  signup: async (name: string, email: string, password: string) => {
    try {
      const response = await client.post("/auth/signup", {
        name,
        email,
        password,
      });
      return response.data;
    } catch (error) {
      console.error("Error signing up:", error);
      throw error;
    }
  },

  signout: async () => {
    try {
      await client.post("/auth/signout");
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  },
}));
