import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  responseZod,
  roomInput,
  roomTypeInput,
  roomUpdate,
} from "@jongna/shared";
import {
  createRoom,
  createRoomType,
  deleteRoom,
  getDashboardStats,
  getRoomById,
  listRooms,
  listRoomTypes,
  updateRoom,
} from "../controller/roomController";
import { requireSession } from "../middleware/authMiddleware";
import { ALLOWED_IMAGE_MIME_TYPES, saveTempImage } from "../lib/uploads";

export default function roomRouter(fastify: FastifyInstance) {
  // Browsing is public; only mutations require a Better Auth session. No RBAC is used.
  fastify.addHook("onRequest", async (request, reply) => {
    if (
      request.method === "GET" ||
      request.method === "HEAD" ||
      request.method === "OPTIONS"
    )
      return;
    return requireSession(request, reply);
  });

  fastify.get(
    "/",
    {
      schema: {
        querystring: z.object({
          page: z.coerce.number().int().positive().default(1),
          pageSize: z.coerce.number().int().positive().max(100).default(50),
          search: z.string().trim().max(100).optional(),
        }),
        response: { 200: responseZod },
      },
    },
    async (request, reply) => {
      const { page, pageSize, search } = request.query as {
        page: number;
        pageSize: number;
        search?: string;
      };
      return reply.send({
        success: true,
        data: await listRooms(page, pageSize, search),
      });
    },
  );

  fastify.get(
    "/status",
    { schema: { response: { 200: responseZod } } },
    async (_request, reply) => {
      return reply.send({ success: true, data: await getDashboardStats() });
    },
  );

  fastify.get(
    "/types",
    { schema: { response: { 200: responseZod } } },
    async (_request, reply) => {
      return reply.send({ success: true, data: await listRoomTypes() });
    },
  );

  fastify.get(
    "/:id",
    {
      schema: {
        params: z.object({ id: z.string().uuid() }),
        response: { 200: responseZod },
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const room = await getRoomById(id);
      if (!room)
        return reply
          .code(404)
          .send({ success: false, message: "Room not found." });
      return reply.send({ success: true, data: room });
    },
  );

  fastify.post(
    "/",
    {
      schema: { body: roomInput, response: { 201: responseZod } },
    },
    async (request, reply) => {
      const room = await createRoom(request.body as never);
      if (!room)
        return reply.code(400).send({
          success: false,
          message:
            "A room with that number exists, its room type is unavailable, or the uploaded image has expired.",
        });
      return reply.code(201).send({ success: true, data: room });
    },
  );

  fastify.patch(
    "/:id",
    {
      schema: {
        params: z.object({ id: z.string().uuid() }),
        body: roomUpdate,
        response: { 200: responseZod },
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const room = await updateRoom(id, request.body as never);
      if (!room)
        return reply.code(400).send({
          success: false,
          message:
            "Room not found, duplicate number, unavailable room type, or the uploaded image has expired.",
        });
      return reply.send({ success: true, data: room });
    },
  );

  fastify.delete(
    "/:id",
    {
      schema: {
        params: z.object({ id: z.string().uuid() }),
        response: { 200: responseZod },
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      if (!(await deleteRoom(id)))
        return reply
          .code(404)
          .send({ success: false, message: "Room not found." });
      return reply.send({ success: true, data: { id } });
    },
  );

  fastify.post(
    "/images",
    { schema: { response: { 201: responseZod } } },
    async (request, reply) => {
      const file = await request.file();
      if (!file)
        return reply
          .code(400)
          .send({ success: false, message: "No image file was provided." });
      if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
        return reply.code(400).send({
          success: false,
          message: "Only JPEG, PNG, WEBP, or GIF images are allowed.",
        });
      }

      const buffer = await file.toBuffer();
      if (file.file.truncated) {
        return reply.code(413).send({
          success: false,
          message: "Image is too large. Maximum size is 5MB.",
        });
      }

      const filename = await saveTempImage(buffer, file.mimetype);
      if (!filename)
        return reply
          .code(400)
          .send({ success: false, message: "Unsupported image type." });
      return reply.code(201).send({ success: true, data: { image: filename } });
    },
  );

  fastify.post(
    "/types",
    {
      schema: { body: roomTypeInput, response: { 201: responseZod } },
    },
    async (request, reply) => {
      const roomType = await createRoomType(request.body as never);
      if (!roomType)
        return reply.code(400).send({
          success: false,
          message: "A room type with that name already exists.",
        });
      return reply.code(201).send({ success: true, data: roomType });
    },
  );
}
