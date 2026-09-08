import { createAuthClient } from "better-auth/react";
import { apiOrigin } from "./api";

export const authClient = createAuthClient({ baseURL: apiOrigin });
