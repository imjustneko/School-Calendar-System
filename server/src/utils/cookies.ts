import { Response } from 'express';

const REFRESH_TOKEN_COOKIE = 'schoolcal_refresh';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

export const setRefreshTokenCookie = (res: Response, token: string): void => {
  res.cookie(REFRESH_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/api/auth', // Only sent to auth endpoints
  });
};

export const clearRefreshTokenCookie = (res: Response): void => {
  res.clearCookie(REFRESH_TOKEN_COOKIE, {
    path: '/api/auth',
  });
};

export const getRefreshTokenFromCookie = (req: { cookies: Record<string, string> }): string | undefined => {
  return req.cookies[REFRESH_TOKEN_COOKIE];
};
