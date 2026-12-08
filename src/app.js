import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import errorHandler from "./middlewares/errorHandler.js";
import userRoute from "./routes/userRoute.js";
import AppError from "./utils/appError.js";
const app = express();
app.use(cookieParser())
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

if (process.env.NODE_ENV !== "test") {
  app.use("/api", limiter);
}

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Ticket Booking System API is running healthy",
    timestamp: new Date().toISOString(),
  });
});
app.use('/api/v1/auth',userRoute);
app.use((req, res, next) => {
  next(new AppError(`Cannot find endpoint ${req.originalUrl}`, 404));
});

app.use(errorHandler);

export default app;
