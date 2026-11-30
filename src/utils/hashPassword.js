
import bcrypt from 'bcrypt';
import AppError from './appError.js';

const saltRounds = 10;

// Hash password
export const hashPassword = async (userPassword) => {
    try {
        const salt = await bcrypt.genSalt(saltRounds);
        return await bcrypt.hash(userPassword, salt);

    } catch (error) {
        throw new AppError('Failed to hash password', 500);
    }
};

// Compare password
export const comparePassword = async (userPassword, hashedPassword) => {
    try {
        return await bcrypt.compare(userPassword, hashedPassword);
    } catch (error) {
        throw new AppError('Failed to compare password', 500);
    }
};
