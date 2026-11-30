import express from "express";
import {
  bookTickets,
  getMyBookings,
} from "../src/controllers/bookingController.js";

const bookingRoute = express.Router();

bookingRoute.post("/bookings", bookTickets);
bookingRoute.get("/bookings/my", getMyBookings);

export default bookingRoute;
