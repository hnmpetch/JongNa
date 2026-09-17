import type { BookingInput } from "@jongna/shared";
import { getRoomById } from "./roomController";
import { client } from "../lib/auth";


export async function BookingRoom(bookingData: BookingInput) {
    try {
        const RoomData = await getRoomById(bookingData.roomId);

        if (!RoomData) {
            return false
        }

        const newBookingData = await client.booking.create({
            data: {
                userId: bookingData.userId,
                roomId: bookingData.roomId,
                check_in_date: bookingData.check_in_date,
                check_out_date: bookingData.check_out_date,
                status: "RESERVE"
            }
        })

        return newBookingData
    } catch (err) {
        return false
    }
}