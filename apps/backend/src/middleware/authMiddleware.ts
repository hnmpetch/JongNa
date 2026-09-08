import { fromNodeHeaders } from "better-auth/node";
import type { FastifyReply, FastifyRequest } from "fastify";
import auth from "../lib/auth";

/**
 * Authentication middleware only verifies a Better Auth session. It deliberately
 * makes no role or permission decision, so there is no RBAC layer in this app.
 */
export async function requireSession(request: FastifyRequest, reply: FastifyReply) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
  if (!session) {
    return reply.code(401).send({ success: false, message: "Please sign in to continue." });
  }
}
