import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { BACKEND_URL } from "../utils/imports";

type User = {
  data: {
    user: { id: string; name: string; email: string };
  };
};

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const response: User = await axios.get(`${BACKEND_URL}/auth/me`, {
        withCredentials: true,
      });
      return response.data.user;
    },
    retry: false,
  });
};
