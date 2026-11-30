import express from "express";
import userRoute from "./userRoute.js";
import concertRoute from "./concertRoute.js";
import bookingRoute from "./bookingRoute.js";
import ticketRoute from "./ticketRoute.js";
const router = express.Router();

router.use(userRoute);
router.use(concertRoute);
router.use(bookingRoute);
router.use(ticketRoute)
export default router;
