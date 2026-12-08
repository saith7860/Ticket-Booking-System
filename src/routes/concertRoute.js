import express from "express";
import {
  getConcerts,
  getConcertById,
  createConcert,
} from "../../controllers/concertController.js";

const concertRoute = express.Router();

concertRoute.get("/concerts", getConcerts);
concertRoute.get("/concerts/:id", getConcertById);
concertRoute.post("/concerts", createConcert);

export default concertRoute;
