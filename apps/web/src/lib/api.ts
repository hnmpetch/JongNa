import axios from "axios";
import type {
  ApiResponse,
  BookingInputApi,
  DashboardStats,
  Room,
  RoomImageUpload,
  RoomInput,
  RoomPage,
  RoomType,
  RoomTypeInput,
  RoomUpdate,
} from "@jongna/shared";
import { data } from "react-router-dom";

export const apiOrigin =
  import.meta.env.VITE_API_ORIGIN ??
  `${window.location.protocol}//${window.location.hostname}:4001`;

/** Room images are served from the `rooms` upload directory; `image` is just the stored filename. */
export function roomImageUrl(image: string | null | undefined): string | null {
  return image ? `${apiOrigin}/uploads/${image}` : null;
}

const api = axios.create({
  baseURL: `${apiOrigin}/api`,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

async function unwrap<T>(
  request: Promise<{ data: ApiResponse<T> }>,
): Promise<T> {
  const response = await request;
  if (!response.data.success || response.data.data === undefined) {
    throw new Error(
      response.data.message ?? "The request could not be completed.",
    );
  }
  return response.data.data;
}

export const bookingApi = {
  create: (data: BookingInputApi) => {
    unwrap<BookingInputApi>(api.post("/booking/create", data))
  }
}

export const roomApi = {
  list: (page = 1, search = "") =>
    unwrap<RoomPage>(
      api.get("/rooms", {
        params: { page, ...(search.trim() ? { search } : {}) },
      }),
    ),
  
  stats: () => unwrap<DashboardStats>(api.get("/rooms/status")),

  types: () => unwrap<RoomType[]>(api.get("/rooms/types")),

  get: (id: string) => unwrap<Room>(api.get(`/rooms/${id}`)),

  createType: (input: RoomTypeInput) =>
    unwrap<RoomType>(api.post("/rooms/types", input)),

  create: (input: RoomInput) => unwrap<Room>(api.post("/rooms", input)),

  update: (id: string, input: RoomUpdate) =>
    unwrap<Room>(api.patch(`/rooms/${id}`, input)),

  remove: (id: string) => unwrap<{ id: string }>(api.delete(`/rooms/${id}`)),

  uploadImage: (file: File) => {
    const formData = new FormData();

    formData.append("file", file);

    return unwrap<RoomImageUpload>(
      api.post("/rooms/images", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );

  },
};

export function apiError(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}
