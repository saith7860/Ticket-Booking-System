import db from "../config/db.js";
import AppError from "../utils/appError.js";
import {
  createToken,
  generateAccessAndRefreshToken,
} from "../utils/tokenFunctions.js";
import { hashPassword, comparePassword, hashPassword } from "../utils/hashPassword.js";
import ApiResponse from "../utils/apiResponse.js";
import sendEmail from "../utils/mail.js";
import jwt from "jsonwebtoken";
import { emailVerificationTemplate, forgetPasswordTemplate } from "../utils/mailTemplates.js";
import { success } from "zod";
const options = {
  httpOnly: true,
  secure: true,
  maxAge: 24 * 60 * 60 * 1000, //expires in 1day
};
export const register = async (req, res, next) => {
  try {
    const { user_name, email, phone, password } = req.body;
    const [result] = await db.query("SELECT * from users where email = ?", [
      email,
    ]);
    if (result.length !== 0) {
      return next(new AppError("User with this email already exists", 400));
    }
    const hashedPassword = await hashPassword(password);
    const [createdUser] = await db.query(
      `INSERT INTO users (user_name,email,phone,password) Values (? ,? ,?, ?)`,
      [user_name, email, phone, hashedPassword],
    );
    const userId = createdUser.insertId;
    if (!userId) {
      throw new AppError("User does not created sucessfully", 400);
    }
    const { tokenWithoutData, hashedToken, expiry } = await createToken();
    await db.query(
      `UPDATE users
     SET email_verification_token = ?,email_verification_token_expiry = ?
     WHERE user_id = ?`,
      [hashedToken, expiry, userId],
    );

    const [newUser] = await db.query(
      `SELECT user_name,email,phone,is_email_verified from users where user_id = ?`,
      [userId],
    );
    if (newUser.length == 0) {
      throw new AppError("Something went wrong while registering a user", 500);
    }
    await sendEmail({
      email: newUser[0]?.email,
      subject: "Please verify your email",
      mailgenContent: emailVerificationTemplate(
        newUser[0]?.user_name,
        `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${tokenWithoutData}`,
      ),
    });
    return ApiResponse.success(
      res,
      201,
      "User created successfully",
      newUser[0],
    );
    // const [user]=await db.query(`SELECT * FROM users WHERE user_id`)
  } catch (error) {
    console.log("error in creating user", error);
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [checkUser] = await db.query(
      "SELECT user_id,email,password from users where email = ?",
      [email],
    );
    if (checkUser.length == 0) {
      throw new AppError("User does not exist", 400);
    }
    const hashPassword = checkUser[0].password;
    const passwordMatch = await comparePassword(password, hashPassword);
    if (passwordMatch == false) {
      throw new AppError("Password does not match", 400);
    }
    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      checkUser[0]?.user_id,
    );
    if (!accessToken && !refreshToken) {
      throw new AppError(
        "Acess or refresh token is not created while login",
        500,
      );
    }
    res.cookie("access-token", accessToken, options);
    res.cookie("refresh-token", refreshToken, options);
    return ApiResponse.success(res, 200, "User login successully");
  } catch (error) {
    next(error);
  }
};
export const logout = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      throw new AppError("User is undefined or not found", 400);
    }
    const refreshToken = req.cookies.refresh_token;
    if (!refreshToken) {
      throw new AppError("Refresh token is undefined", 400);
    }
    const [foundUser] = await db.query(
      `SELECT refresh_token from users where user_id = ?`,
      [user.user_id],
    );
    if (!foundUser) {
      throw new AppError("User not found", 400);
    }
    await db.query(`UPDATE users SET refresh_token = ? where user_id = ?`, [
     undefined, user.user_id,
    ]);
    res.clearCookie("refresh_token", options);
    res.clearCookie("access", options);
    return (ApiResponse, success(res, 200, "User logout sucessfully", {}));
  } catch (error) {
    next(error);
  }
};
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      throw new AppError("User is undefined or not found", 400);
    }
    return ApiResponse.success(res, 200, "User login successully", user);
  } catch (error) {
    next(error);
  }
};
export const refreshTokenAgain = async (req, res, next) => {
  try {
    const refreshTokenFromCookies = req.cookies.refresh_token;
    if (!refreshTokenFromCookies) {
      throw new AppError("Refresh token is undefined", 400);
    }
    const decodedToken = jwt.verify(
      refreshTokenFromCookies,
      process.env.REFRESH_TOKEN_SECRET,
    );
    const [foundUser] = await db.query(
      `SELECT refresh_token from users where user_id = ?`,
      [decodedToken?.user_id],
    );
    if (!foundUser) {
      throw new AppError("User not found", 400);
    }
    if (refreshTokenFromCookies !== foundUser[0].refresh_token) {
      throw new AppError("Refresh token is expired", 401);
    }
    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshToken(checkUser[0]?.user_id);
    if (!accessToken && !newRefreshToken) {
      throw new AppError(
        "Acess or refresh token is not created while refreshing tokens",
        500,
      );
    }
    await db.query(`UPDATE users SET refresh_token= ? where user_id = ?`, [
      newRefreshToken,
      user.user_id,
    ]);
    res.cookie("access-token", accessToken, options);
    res.cookie("refresh-token", newRefreshToken, options);
    return ApiResponse.success(res, 200, "Token is refreshed sucessfully");
  } catch (error) {
    next(error);
  }
};
export const verifyEmail = async (req, res, next) => {
  try {
    const {verificationToken}=req.params;
    if (!verificationToken) {
        throw new AppError('Verification token is missing',400)
    }
     const hashedToken=crypto.createHash('sha256').update(verificationToken).digest('hex');
     const [foundUser] = await db.query(
      `SELECT email_verification_token,email_verification_token_expiry from users where email_verification_token = ? AND  email_verification_token_expiry > ${Date.now()}`,
      [hashedToken],
    );
    if (foundUser.length==0) {
         throw new AppError("Token is invalid or expired", 400);
    }
    await db.query(`UPDATE users SET is_email_verified = ?,email_verification_token = ?,email_verification_token_expiry = ? where user_id = ?`, [true,undefined,undefined,user.user_id,
    ]);
    return ApiResponse.success(res, 200, "Email verified successfully", user);
  } catch (error) {
    next(error);
  }
};
export const resendVerificationEmail = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      throw new AppError("User is undefined or not found", 400);
    }
      const [userFound] = await db.query("SELECT * from users where email = ?", [
      user.email,
    ]);
    if (userFound.length==0) {
      throw new AppError('User is not registerd',400)
    }
    if (userFound[0]?.is_email_verified) {
      throw new AppError('User is already verified',400)
    }
    const { tokenWithoutData, hashedToken, expiry } = await createToken();
    await db.query(
      `UPDATE users
     SET email_verification_token = ?,email_verification_token_expiry = ?
     WHERE user_id = ?`,
      [hashedToken, expiry, userFound[0]?.user_id],
    );
    await sendEmail({
      email: userFound[0]?.email,
      subject: "Please verify your email",
      mailgenContent: emailVerificationTemplate(
        userFound[0]?.user_name,
        `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${tokenWithoutData}`,
      ),
    });
    return ApiResponse.success(res, 200, "Email is sent to your emailbox.Check it again", userFound);
  } catch (error) {
    next(error);
  }
};
export const forgetPassword = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      throw new AppError("User is undefined or not found", 400);
    }
    const [userFound] = await db.query("SELECT * from users where user_id = ?", [
      user.user_id,
    ]);
    if (userFound.length== 0) {
      return next(new AppError("User does not exists", 400));
    }
   const { tokenWithoutData, hashedToken, expiry } = await createToken();
    await db.query(
      `UPDATE users
     SET forget_password_token = ?,forget_password_token_expiry = ?
     WHERE user_id = ?`,
      [hashedToken, expiry, user.user_id],
    );
    await sendEmail({
      email: userFound[0]?.email,
      subject: "Reset your password",
      mailgenContent: forgetPasswordTemplate(
        userFound[0]?.user_name,
        `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${tokenWithoutData}`,
      ),
    });
    return ApiResponse.success(res, 200, "Forget password email is sent sucessfully", user);
  } catch (error) {
    next(error);
  }
};
export const resetPassword = async (req, res, next) => {
  try {
   const {password}=req.body;
   if (!password) {
    throw new AppError('Password is undefined or null',400)
   }
   const {resetPasswordToken}=req.params;
   if (!resetPasswordToken) {
    throw new AppError("Rest password token is undefined",400);
    
   }
       const hashedToken=crypto.createHash('sha256').update(resetPasswordToken).digest('hex');
     const [foundUser] = await db.query(
      `SELECT user_id,forget_password_token,forget_password_token_expiry from users where forget_password_token = ? AND forget_password_token_expiry > ${Date.now()}`,
      [hashedToken],
    );
    if (foundUser.length==0) {
         throw new AppError("Token is invalid or expired", 400);
    }
    const hashedPassword = await hashPassword(password);
    await db.query(`UPDATE users SET password = ?,forget_password_token,forget_password_token_expiry where user_id=`,[hashedPassword,undefined,undefined,foundUser[0]?.user_id])
    
    return ApiResponse.success(res, 200, "Password is reset successfully");
  } catch (error) {
    next(error);
  }
};
export const changePassword = async (req, res, next) => {
  try {
    const user=req.user;
       if (!user) {
      throw new AppError("User is undefined or not found", 400);
    }
     const [userFound] = await db.query("SELECT * from users where user_id = ?", [
      user.user_id,
    ]);
    if (userFound.length== 0) {
      return next(new AppError("User does not exists", 400));
    }
    
    const {oldPassword,newPassword}=req.body;
    if (!oldPassword || !newPassword) {
      throw new AppError("old password or new password is undefined",400);  
    }
   
    const isPasswordCorrect=await comparePassword(oldPassword,userFound[0]?.password);
    if (!isPasswordCorrect) {
    throw new AppError('Old Password is not correct.Try forgetting the password',400)
    }
     const hashPassword=await hashPassword(newPassword)
     await db.query('UPDATE users SET password = ? where user_id = ?',[hashPassword,userFound[0]?.user_id])
    
    return ApiResponse.success(res, 200, "Password is changed successfully", user);
  } catch (error) {
    next(error);
  }
};