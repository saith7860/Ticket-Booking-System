import jwt from "jsonwebtoken"
import crypto from 'crypto'
import db from "../config/db.js"
import AppError from "./appError.js"
export const createAccessToken=(userData)=>{
    try {
        const payload={email:userData.email,user_id:userData.user_id}
        return jwt.sign(payload,process.env.ACCESS_TOKEN_SECRET,{expiresIn:process.env.ACCESS_TOKEN_SECRET_EXPIRY})
    } catch (error) {
        console.log('error in generating access token',error)
    }
}
export const createRefreshToken=(userData)=>{
    try {
        const payload={user_id:userData.user_id}
        return jwt.sign(payload,process.env.REFRESH_TOKEN_SECRET,{expiresIn:process.env.REFRESH_TOKEN_SECRET_EXPIRY})
    } catch (error) {
        console.log('error in generating refresh token',error)
    }
}
export const createToken=async()=>{
    try {
        const tokenWithoutData=crypto.randomBytes(32).toString('hex');
        const hashedToken=crypto.createHash('sha256').update(tokenWithoutData).digest('hex');
        const expiry=new Date(Date.now() +(20*60*1000))
        return {tokenWithoutData,hashedToken,expiry}
    } catch (error) {
        console.log('error in creating token',error)
    }
}
export const verifyToken=async(token)=>{
    try {
        return jwt.verify(token,ACCESS_TOKEN_SECRET)
    } catch (error) {
        console.log('error in verifying token',verifyToken)
    }
}
export const generateAccessAndRefreshToken=async (userId) => {
    try {
        const [user]=await db.query(`SELECT * FROM users where user_id = ?`,[userId])
        if (user.length==0) {
            throw new AppError('User does not exist',400)
        }
        const accessToken=createAccessToken(user);
        const refreshToken=createRefreshToken(user);
       await db.query(
    `UPDATE users
     SET refresh_token = ?
     WHERE user_id = ?`,
    [refreshToken, userId]
);
        return {accessToken,refreshToken}
    } catch (error) {
        console.log('error in geneationg accesss and refresh token',error)
    }
}