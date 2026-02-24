import { Request, Response, NextFunction } from 'express';
import {
  registerUser,
  loginUser,
  refreshTokens,
  logoutUser,
  getUserById,
} from './auth.service';
import { sendSuccess, sendCreated, sendError } from '../../utils/response';
import { setRefreshTokenCookie, clearRefreshTokenCookie, getRefreshTokenFromCookie } from '../../utils/cookies';

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await registerUser(req.body);
    sendCreated(res, user, 'Account created successfully');
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { accessToken, refreshToken, user } = await loginUser(req.body);
    setRefreshTokenCookie(res, refreshToken);
    sendSuccess(res, { accessToken, user }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Accept from cookie (preferred) or body (for mobile clients)
    const tokenFromCookie = getRefreshTokenFromCookie(req);
    const tokenFromBody = req.body?.refreshToken as string | undefined;
    const refreshTokenValue = tokenFromCookie || tokenFromBody;

    if (!refreshTokenValue) {
      sendError(res, 'Refresh token required', 401);
      return;
    }

    const { accessToken, refreshToken: newRefreshToken, user } = await refreshTokens(refreshTokenValue);
    setRefreshTokenCookie(res, newRefreshToken);
    sendSuccess(res, { accessToken, user }, 'Token refreshed');
  } catch (err) {
    next(err);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tokenFromCookie = getRefreshTokenFromCookie(req);
    const tokenFromBody = req.body?.refreshToken as string | undefined;
    const refreshTokenValue = tokenFromCookie || tokenFromBody;

    if (refreshTokenValue) {
      await logoutUser(refreshTokenValue);
    }

    clearRefreshTokenCookie(res);
    sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await getUserById(req.user!.userId);
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
};
