import express from "express";
import { register, login } from "../src/controllers/userContoller.js";

const userRoute = express.Router();

userRoute.post("/auth/register", register);
userRoute.post("/auth/login", login);

export default userRoute;
 