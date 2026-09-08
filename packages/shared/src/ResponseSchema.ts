import { z } from "zod";

/** Common envelope used by the Fastify routes and Axios client. */
export const responseZod = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.unknown().optional(),
});

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};
