import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from "@fastify/type-provider-zod";
import { fromNodeHeaders } from "better-auth/node";
import Fastify from "fastify";
import auth from "./src/lib/auth";

const fastify = Fastify({
    logger: true
}).withTypeProvider<ZodTypeProvider>()

// * I'am use Zod with fastify
// * Fix the router too

fastify.setValidatorCompiler(validatorCompiler)
fastify.setSerializerCompiler(serializerCompiler)

fastify.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    async handler(request, reply) {
        try {
            const url = new URL(request.url, `http://${request.headers.host}`)

            const headers = fromNodeHeaders(request.headers)

            const req = new Request(url.toString(), {
                method: request.method,
                headers,
                ...(request.body? { body: JSON.stringify(request.body) } : {} )
            })

            const response = await auth.handler(req)

            reply.status(response.status)
            response.headers.forEach((value, key) => reply.header(key, value))
            return reply.send(response.body ? await response.text() : null)
        } catch (error) {
            fastify.log.error(`Authentication error: ${error}`)
            return reply.status(500).send({
                error: "Internal authentication error",
                code: "AUTH_FAILURE"
            })
        }
    }
})


fastify.listen({
    port: process.env.PORT
}, (err, adds) => {
    fastify.log.info("Server stating..")
})