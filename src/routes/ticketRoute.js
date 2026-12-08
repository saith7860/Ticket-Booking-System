import express from "express";
import { createTicket,getTicket } from "../../controllers/ticketController.js";

const ticketRoute = express.Router();

ticketRoute.post("/tickets", createTicket);
ticketRoute.get("/tickets/:id",getTicket);
export default ticketRoute;