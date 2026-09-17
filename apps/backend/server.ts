import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from "@fastify/type-provider-zod";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { fromNodeHeaders } from "better-auth/node";
import Fastify from "fastify";
import auth from "./src/lib/auth";
import { ensureUploadDirs, ROOMS_DIR } from "./src/lib/uploads";
import roomRouter from "./src/routers/roomRouter";
import BookingRoute from "./src/routers/bookingRouter";

await ensureUploadDirs();

const fastify = Fastify({ logger: true }).withTypeProvider<ZodTypeProvider>();
fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);

const allowedWebOrigins = [...new Set([
  process.env.WEB_ORIGIN,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter((origin): origin is string => Boolean(origin)))];
fastify.register(cors, { origin: allowedWebOrigins, credentials: true, methods:["GET", "POST", "PATCH", "QUERY", "OPTION"] });
fastify.register(multipart, { limits: { fileSize: 5 * 1024 * 1024 } });
// Only the final `rooms` directory is served publicly; pending `temp` uploads stay private.
fastify.register(fastifyStatic, { root: ROOMS_DIR, prefix: "/uploads/" });

// Better Auth endpoints stay public. Every /api/rooms endpoint has session middleware.
fastify.route({
  method: ["GET", "POST"],
  url: "/api/auth/*",
  async handler(request, reply) {
    try {
      const url = new URL(request.url, `http://${request.headers.host}`);
      const headers = fromNodeHeaders(request.headers);
      const response = await auth.handler(new Request(url, {
        method: request.method,
        headers,
        body: request.body === undefined ? undefined : JSON.stringify(request.body),
      }));
      response.headers.forEach((value, key) => reply.header(key, value));
      return reply.code(response.status).send(response.body ? await response.text() : null);
    } catch (error) {
      fastify.log.error(error, "Authentication error");
      return reply.code(500).send({ success: false, message: "Authentication service error." });
    }
  },
});

fastify.register(roomRouter, { prefix: "/api/rooms" });
fastify.register(BookingRoute, { prefix: "/api/booking" });

try {
  await fastify.listen({ port: Number(process.env.PORT ?? 4001), host: process.env.HOST ?? "0.0.0.0" });
} catch (error) {
  fastify.log.error(error);
  process.exit(1);
}
