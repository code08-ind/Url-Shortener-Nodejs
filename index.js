import express from 'express';
import userRouter from './routes/user.routes.js';
import urlRouter from './routes/url.routes.js';
import { authenticationMiddleware } from './middleware/auth.middleware.js';
import dotenv from 'dotenv';

const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(express.json());
app.use(dotenv.config());
app.use(authenticationMiddleware);

app.use('/user', userRouter);
app.use(urlRouter);

app.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`);
});