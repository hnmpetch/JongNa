import type {
  Room,
  RoomInput,
  RoomPage,
  RoomStatus,
  RoomType,
  RoomTypeInput,
  RoomUpdate,
} from "@jongna/shared";
import { client } from "../lib/auth";
import { deleteRoomImage, promoteTempImage } from "../lib/uploads";

const roomSelect = {
  id: true,
  number: true,
  roomTypeId: true,
  price: true,
  status: true,
  image: true,
  createdAt: true,
  updatedAt: true,
  roomType: { select: { id: true, name: true, description: true } },
} as const;

type RoomRecord = {
  id: string;
  number: string;
  roomTypeId: number;
  price: { toString(): string } | number;
  status: string;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
  roomType: { id: number; name: string; description: string | null };
};

function toRoomDto(room: RoomRecord): Room {
  return {
    id: room.id,
    number: room.number,
    roomTypeId: room.roomTypeId,
    price: Number(room.price),
    status: room.status as RoomStatus,
    image: room.image,
    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
    roomType: room.roomType,
  };
}

export async function getRoomById(id: string): Promise<Room | null> {
  const room = await client.room.findFirst({
    where: { id, isDeleted: false },
    select: roomSelect,
  });
  return room ? toRoomDto(room) : null;
}

export async function listRooms(
  page = 1,
  pageSize = 50,
  search = "",
): Promise<RoomPage> {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(100, Math.max(1, pageSize));
  const query = search.trim();
  const where = query
    ? {
        isDeleted: false,
        OR: [
          { number: { contains: query, mode: "insensitive" as const } },
          {
            roomType: {
              name: { contains: query, mode: "insensitive" as const },
            },
          },
        ],
      }
    : { isDeleted: false };
  const [items, total] = await Promise.all([
    client.room.findMany({
      where,
      select: roomSelect,
      orderBy: { number: "asc" },
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
    }),
    client.room.count({ where }),
  ]);

  return {
    items: items.map(toRoomDto),
    total,
    page: safePage,
    pageSize: safePageSize,
  };
}

export async function listRoomTypes(): Promise<RoomType[]> {
  return client.roomType.findMany({
    where: { isDelete: false },
    select: { id: true, name: true, description: true },
    orderBy: { name: "asc" },
  });
}

export async function createRoom(input: RoomInput): Promise<Room | null> {
  const [existing, roomType] = await Promise.all([
    client.room.findUnique({ where: { number: input.number } }),
    client.roomType.findFirst({
      where: { id: input.roomTypeId, isDelete: false },
    }),
  ]);
  if (existing || !roomType) return null;

  const { image, ...rest } = input;
  if (image && !(await promoteTempImage(image))) return null;

  const room = await client.room.create({
    data: { ...rest, image: image ?? null },
    select: roomSelect,
  });
  return toRoomDto(room);
}

export async function updateRoom(
  id: string,
  input: RoomUpdate,
): Promise<Room | null> {
  const existing = await client.room.findFirst({
    where: { id, isDeleted: false },
  });
  if (!existing) return null;

  if (input.number && input.number !== existing.number) {
    const duplicate = await client.room.findUnique({
      where: { number: input.number },
    });
    if (duplicate) return null;
  }
  if (input.roomTypeId) {
    const roomType = await client.roomType.findFirst({
      where: { id: input.roomTypeId, isDelete: false },
    });
    if (!roomType) return null;
  }

  const { image, ...rest } = input;
  let imageUpdate: { image?: string | null } = {};
  if (image === null) {
    if (existing.image) await deleteRoomImage(existing.image);
    imageUpdate = { image: null };
  } else if (image !== undefined && image !== existing.image) {
    if (!(await promoteTempImage(image))) return null;
    if (existing.image) await deleteRoomImage(existing.image);
    imageUpdate = { image };
  }

  const room = await client.room.update({
    where: { id },
    data: { ...rest, ...imageUpdate },
    select: roomSelect,
  });
  return toRoomDto(room);
}

/** Soft deletion preserves historic hotel records while hiding the room from the dashboard. */
export async function deleteRoom(id: string): Promise<boolean> {
  const existing = await client.room.findFirst({
    where: { id, isDeleted: false },
    select: { id: true },
  });
  if (!existing) return false;
  await client.room.update({
    where: { id },
    data: { isDeleted: true, deletedAt: new Date(), status: "DELETED" },
  });
  return true;
}

export async function getDashboardStats() {
  const base = { isDeleted: false };
  const [total, available, unavailable, cleaning] = await Promise.all([
    client.room.count({ where: base }),
    client.room.count({ where: { ...base, status: "AVILIBLE" } }),
    client.room.count({ where: { ...base, status: "UNAVILIBLE" } }),
    client.room.count({ where: { ...base, status: "CLEANING" } }),
  ]);
  return { total, available, unavailable, cleaning };
}

export async function createRoomType(
  input: RoomTypeInput,
): Promise<RoomType | null> {
  const existing = await client.roomType.findUnique({
    where: { name: input.name },
  });
  if (existing) return null;
  return client.roomType.create({
    data: input,
    select: { id: true, name: true, description: true },
  });
}
