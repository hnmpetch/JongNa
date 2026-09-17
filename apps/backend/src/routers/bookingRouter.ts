import { booking, bookingInput, bookingInputApi, responseZod, type BookingInput, type BookingInputApi } from "@jongna/shared";
import type { FastifyInstance } from "fastify";
import { requireSession } from "../middleware/authMiddleware";
import auth from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { BookingRoom } from "../controller/bookController";


export default function BookingRoute(fastify: FastifyInstance) {
    fastify.post("/create", {
        preHandler: requireSession,
        schema: {
            body: bookingInputApi,
            response: {
                200: responseZod
            }
        }
    }, async (req, res) => {

        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers)
        })

        if (!session) {
            return res.code(401).send({ success: false, message: "Please sign in to continue." });
        }

        const userId = session.user.id;

        const body = req.body as BookingInputApi;

        const bookingData = {
            userId: userId,
            ...body
        }

        if(!bookingData) {
            return res.code(400).send({
                success: false,
                message: "Can't parse body"
            })
        }

        const NewBooking = await BookingRoom(bookingData as BookingInput)

        if (!NewBooking) {
            return res.code(400).send({
                success: false,
                message: "Can't create booking"
            })
        }

        return res.send({
            success: true,
            data: NewBooking
        })
    })
}