import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";
const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
const authMiddleware = (req, res, next) => {
  // Grab token from the authorization header
  const authHeader = req.headers.authorization;
   if (!authHeader) {
    throw new AppError(401,'Auth header is missing')
  }
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
   throw new AppError(403,'Token is missing!');
  }
    if (!accessTokenSecret) {
      throw new AppError(500,'Access Token secret is undefined!');
    }
  try {
  const decoded = jwt.verify(token, accessTokenSecret,{
    algorithms: ["HS256"],
  });
  req.user = decoded;

    next();
  } catch (error) {
   next(error)
  }
};

export default authMiddleware;
