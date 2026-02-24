import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export interface JWTPayload {
  userId: string;
  role: 'USER' | 'ADMIN';
  iat?: number;
  exp?: number;
}

const getAccessSecret = () => {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error('JWT_ACCESS_SECRET is not defined');
  return secret;
};

const getRefreshSecret = () => {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new Error('JWT_REFRESH_SECRET is not defined');
  return secret;
};

export const generateAccessToken = (payload: Omit<JWTPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(payload, getAccessSecret(), { expiresIn: '15m' });
};

export const generateRefreshTokenValue = (): string => {
  // Refresh tokens are random UUIDs stored in the database (not JWTs)
  // This avoids stateless refresh token issues and enables revocation
  return uuidv4();
};

export const verifyAccessToken = (token: string): JWTPayload => {
  return jwt.verify(token, getAccessSecret()) as JWTPayload;
};

// Used only for the initial cookie-based refresh flow
export const signRefreshJwt = (payload: Omit<JWTPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(payload, getRefreshSecret(), { expiresIn: '7d' });
};

export const verifyRefreshJwt = (token: string): JWTPayload => {
  return jwt.verify(token, getRefreshSecret()) as JWTPayload;
};
