import express from "express";
import userRoute from "./userRoute.js";
import concertRoute from "./concertRoute.js";
import bookingRoute from "./bookingRoute.js";
import ticketRoute from "./ticketRoute.js";
const apiRouter = express.Router();

apiRouter.use("/auth", userRoute);
apiRouter.use("/", concertRoute);
apiRouter.use("/", bookingRoute);
apiRouter.use("/", ticketRoute)
export default apiRouter;
