import express from "express";
import { register, login,logout,getCurrentUser,refreshTokenAgain,verifyEmail,forgetPassword,resetPassword ,changePassword} from "../controllers/userContoller.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const userRoute = express.Router();
//unsecured routes
userRoute.post("/register", register);
userRoute.post("/login", login);
userRoute.post("/refresh-token", refreshTokenAgain);
userRoute.post("/verify-email/:verificationToken", verifyEmail);
userRoute.post("/resend-email", resendVerificationEmail);
userRoute.post("/forget-password", forgetPassword);
userRoute.post("/reset-password/:resetPasswordToken", resetPassword);
//secured routes
userRoute.post("/logout",authMiddleware, logout);
userRoute.get("/current-user",authMiddleware, getCurrentUser);
userRoute.post("/change-password",authMiddleware, changePassword);
export default userRoute;
 