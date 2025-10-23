import jwt from "jsonwebtoken";
import { userTokenSchema } from '../validations/token.validation.js';

const tokenBlacklist = new Set();

export async function generateToken(payload) {
    // validate the payload first and then generate the tokens accordingly
    const validationResult = await userTokenSchema.safeParse(payload);

    if (validationResult.error) throw new Error(validationResult.error.message);

    const { validatedPayload } = validationResult.data;

    const token = jwt.sign(validatedPayload, process.env.JWT_SECRET);
    return token;
}

export function validateUserToken(token){
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        return payload;   
    } catch (error) {
        return null;
    }
}

export function deleteToken(token) {
    tokenBlacklist.add(token);
}

export function isTokenBlacklisted(token) {
    return tokenBlacklist.has(token);
}