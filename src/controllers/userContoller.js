import db from '../config/db.js'
import AppError from '../utils/appError.js';
import { hashPassword,comparePassword } from '../utils/hashPassword.js';
import ApiResponse from '../utils/apiResponse.js'
export const register=async (req,res,next) => {
    try {
        const {user_name,email,phone,password}=req.body;
        const [result]=await db.query('SELECT * from users where email = ?',[email]);
        if (result.length!==0) {
            return next(new AppError('User with this email already exists',400))
        }
        const hashedPassword=await hashPassword(password)
        const [createdUser]=await db.query(`INSERT INTO users (user_name,email,phone,password) Values (? ,? ,?, ?)`,[user_name,email,phone,hashedPassword]);
        if (createdUser.length==0) {
          throw new AppError('User is not created.Try again',400)
        }
        return ApiResponse.success(
            res,
            201,
            'User created successfully',
            createdUser[0]
        )
        // const [user]=await db.query(`SELECT * FROM users WHERE user_id`)
    } catch (error) {
        console.log('error in creating user',error)
        next(error)
    }
}

export const login = async (req, res, next) => {
    try {
  const {email,password}=req.body;
  const [checkUser]=await db.query('SELECT email,password from users where email = ?',[email]);
  if (checkUser.length==0) {
    throw new AppError('User does not exist',400)
  }
  const hashPassword=checkUser[0].password;
  const passwordMatch=await comparePassword(password,hashPassword);
  if (passwordMatch==false) {
  throw new AppError('Password does not match',400)
    }
  return ApiResponse.success(res,201,'User login successully')

    } catch (error) {
        next(error);
    }
};
