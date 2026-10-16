import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: string;
    phone?: string;
    accessToken?: string;
  }

  interface Session {
    accessToken?: string;
    user: {
      id: string;
      role?: string;
      phone?: string;
    } & DefaultSession["user"];
  }
}
