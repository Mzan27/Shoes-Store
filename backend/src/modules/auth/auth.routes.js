import { Router } from 'express';
import { authController } from './auth.controller.js';
import { loginSchema, registerSchema, googleLoginSchema } from './auth.validator.js';
import { authenticate } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/errorHandler.js';
import { asyncHandler } from '../../shared/utils/apiResponse.js';

export const authRouter = Router();

authRouter.post('/register', validate(registerSchema), asyncHandler(authController.register));
authRouter.post('/login', validate(loginSchema), asyncHandler(authController.login));
authRouter.post('/google', validate(googleLoginSchema), asyncHandler(authController.googleLogin));
authRouter.get('/me', authenticate, asyncHandler(authController.me));
authRouter.post('/logout', authenticate, asyncHandler(authController.logout));
