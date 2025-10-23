import { isTokenBlacklisted, validateUserToken } from '../utils/token.js';

/**
 * @param {import("express").Request} req 
 * @param {import("express").Response} res 
 * @param {import("express").NextFunction} next 
 */
export function authenticationMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];

    // get the token
    const [_, token] = authHeader.split(" ");

    // Logged out user
    if (!authHeader) return next();

    if (!authHeader.startsWith('Bearer')) {
        return res.status(400).json({ error: 'Authorizatiion Header must start with Bearer' });
    }

    // To check if the user is logged out and is the token invalidated.
    if (!token || isTokenBlacklisted(token)) {
        return req.status(401).json({ error: "Token is invalidated or missing" });
    }

    // to get the payload or user id who created the token
    const payload = validateUserToken(token);

    req.user = payload;
    next();
}

/**
 * @param {import("express").Request} req 
 * @param {import("express").Response} res 
 * @param {import("express").NextFunction} next 
 */
export function ensureAuthenticated(req, res, next) {
    // If we have not authenticated, we will get the issue.
    if (!req.user || !req.user?.id) {
        return res.status(401).json({ error: "You must be logged in to access this resource." })
    }

    next();
}