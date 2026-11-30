import jwt from "jsonwebtoken";
import AppError from "../utils/appError";
import db from "../config/db";
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Access denied. No token provided.", 401);
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new AppError("Access denied. No token provided.", 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [admins] = await pool.execute(
      "SELECT id, name, email, role FROM admins WHERE id = ?",
      [decoded.id],
    );

    if (!admins.length) {
      throw new AppError("Administrator not found.", 401);
    }

    req.admin = admins[0];

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(
        new AppError("Your session has expired. Please log in again.", 401),
      );
    }

    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid authentication token.", 401));
    }

    next(error);
  }
};

export default verifyToken;
