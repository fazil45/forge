import axios from "axios";
import { BACKEND_URL } from "../utils/imports";

export type User = { id: string; name: string; email: string };

const client = axios.create({ baseURL: BACKEND_URL, withCredentials: true });

export async function getMe() {
  const { data } = await client.get<{ user: User | null }>("/auth/me");
  return data.user;
}

export async function signUp(input: { name: string; email: string; password: string }) {
  const { data } = await client.post<{ user: User }>("/auth/signup", input);
  return data.user;
}

export async function signIn(input: { email: string; password: string }) {
  const { data } = await client.post<{ user: User }>("/auth/signin", input);
  return data.user;
}

export async function signOut() {
  await client.post("/auth/signout");
}
