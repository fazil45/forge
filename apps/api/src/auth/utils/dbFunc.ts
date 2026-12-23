import { db } from "@repo/db";
type User = {
  createdAt: Date;
  email: string;
  id: string;
  name: string | null;
  password: string;
  updatedAt: Date;
};

export const getUserByEmail = async (email: string): Promise<User | void> => {
  try {
    const user = await db.orm.public.User.first({
      email: email,
    });

    if (user) {
      return user;
    }
  } catch (error) {
    console.error("Error checking user existence:", error);
  }
};

export const createUser = async (
  name:string,
  email: string,
  password: string,
): Promise<User | void> => {
  try {
    const user = await db.orm.public.User.create({
      name: name,
      email: email,
      password: password,
    });

    if (!user) {
      return;
    }

    return user;
  } catch (error) {
    console.error("Error creating user:", error);
  }
};

export const getUserById = async (id: string): Promise<User | void> => {
  try {
    const user = await db.orm.public.User.first({
      id: id,
    });

    if (user) {
      return user;
    }
  } catch (error) {
    console.error("Error fetching user by ID:", error);
  }
};
