import z from "zod";

export const bookingStatus = z.enum([
    "RESERVE",
    "CHECK_IN",
    "CHECK_OUT",
    "CANCELLED"
])

export const booking = z.object({
    id: z.uuid(),
    userId: z.uuid(),
    roomId: z.uuid(),
    check_in_date: z.string(),
    check_out_date: z.string(),
    note: z.string().optional(),
    status: bookingStatus,
    cancelAt: z.string().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
})

export const bookingInput = booking.omit({
    id: true,
    status: true,
    cancelAt: true,
    createdAt: true,
    updatedAt: true
})

export const bookingInputApi = bookingInput.omit({userId: true})

export type BookingInputApi = z.infer<typeof bookingInputApi>
export type Booking = z.infer<typeof booking>

export type BookingInput = z.infer<typeof bookingInput>