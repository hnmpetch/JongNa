import { z } from "zod";

/** Values shared by the API and the dashboard. Kept intentionally free of Prisma types. */
export const RoomStatus = z.enum(["AVILIBLE", "UNAVILIBLE", "CLEANING", "DELETED"]);
export type RoomStatus = z.infer<typeof RoomStatus>;

export const roomInput = z.object({
  number: z.string().trim().min(1, "Room number is required").max(32),
  roomTypeId: z.coerce.number().int().positive(),
  price: z.coerce.number().finite().nonnegative(),
  status: RoomStatus.optional().default("UNAVILIBLE"),
  /** Filename returned by `POST /api/rooms/images`, pending promotion from the temp upload directory. */
  image: z.string().trim().min(1).max(255).optional(),
});

/** `image: null` explicitly clears an existing room image; `undefined` leaves it untouched. */
export const roomUpdate = roomInput.partial().extend({
  image: z.string().trim().min(1).max(255).nullable().optional(),
});
export type RoomInput = z.infer<typeof roomInput>;
export type RoomUpdate = z.infer<typeof roomUpdate>;

export const roomTypeInput = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(3000).optional(),
});
export const roomTypeUpdate = roomTypeInput.partial();
export type RoomTypeInput = z.infer<typeof roomTypeInput>;
export type RoomTypeUpdate = z.infer<typeof roomTypeUpdate>;

/** JSON shape returned to browser clients (dates and money are serializable strings/numbers). */
export const roomTypeSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
});
export type RoomType = z.infer<typeof roomTypeSchema>;

export const roomSchema = z.object({
  id: z.string().uuid(),
  number: z.string(),
  roomTypeId: z.number().int(),
  price: z.number(),
  status: RoomStatus,
  image: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  roomType: roomTypeSchema,
});
export type Room = z.infer<typeof roomSchema>;

export const roomPageSchema = z.object({
  items: z.array(roomSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});
export type RoomPage = z.infer<typeof roomPageSchema>;

export const roomImageUploadSchema = z.object({
  image: z.string(),
});
export type RoomImageUpload = z.infer<typeof roomImageUploadSchema>;

export const dashboardStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  available: z.number().int().nonnegative(),
  unavailable: z.number().int().nonnegative(),
  cleaning: z.number().int().nonnegative(),
});
export type DashboardStats = z.infer<typeof dashboardStatsSchema>;
