import express from 'express';
import { loginPostRequestBodySchema, signupPostRequestBodySchema } from '../validations/request.validation.js';
import { getHashedPassword } from '../utils/hash.js';
import { getUserByEmail, insertUser } from '../services/user.service.js';
import { generateToken, deleteToken } from '../utils/token.js';

const router = express.Router();

router.post("/signup", async (req, res) => {
    // Using the zod, we will get the result of the validations applied over the req.body
    const validationResult = await signupPostRequestBodySchema.safeParseAsync(req.body);

    // If our validation messages get failed, we will get this error.
    if (validationResult.error) {
        return res.status(400).json({ error: validationResult.error.format() });
    }

    const { firstname, lastname, email, password } = validationResult.data;

    // Check if there is any existing user
    const existingUser = await getUserByEmail(email);

    if (existingUser) return res.status(400).json({ error: `User with email ${email} already exists!` });

    // Generating a hashed password using the salt
    const { salt, password: hashedPassword } = getHashedPassword(password);

    // We created a user and we want the id to be returned here.
    const user = await insertUser(firstname, lastname, email, hashedPassword);

    return res.status(201).json({ data: { userId: user.id } });
});

router.post("/login", async (req, res) => {
    const validationResult = await loginPostRequestBodySchema.safeParseAsync(req.body);

    if (validationResult.error) {
        return res.status(400).json({ error: validationResult.error.format() });
    }

    const { email, password } = validationResult.data;

    const user = await getUserByEmail(email);

    const { password: hashedPassword } = getHashedPassword(password, user.salt);

    if (user.password !== hashedPassword || !user) {
        return res.status(400).json({ error: "Invalid Credentials" });
    }

    // If login is successful, we create a jwt token where we are passing the payload as id and a secret.
    const token = await generateToken({id: user.id});

    return res.json({ token });
});

router.post("/logout", async (req, res) => {
    const authHeader = req.headers["authorization"];

    const [_, token] = authHeader.split(' ');

    if (!token) {
        return res.status(400).json({ message: "No token provided" });
    }

    // Optionally verify token before deleting/blacklisting
    try {
        jwt.verify(token, process.env.JWT_SECRET);
        deleteToken(token); // Blacklist or invalidate token
        return res.status(200).json({ message: "Logged out successfully" });
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
});

export default router;