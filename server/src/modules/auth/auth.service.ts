import bcrypt from 'bcryptjs';
import { addDays } from 'date-fns';
import { prisma } from '../../config/database';
import { generateAccessToken, generateRefreshTokenValue } from '../../config/jwt';
import { RegisterInput, LoginInput } from './auth.schema';

const SALT_ROUNDS = 12;

export type SafeUser = {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
};

const safeUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
};

export const registerUser = async (input: RegisterInput): Promise<SafeUser> => {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new Error('Email already in use');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash,
    },
    select: safeUserSelect,
  });

  return user as SafeUser;
};

export const loginUser = async (
  input: LoginInput
): Promise<{ accessToken: string; refreshToken: string; user: SafeUser }> => {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const passwordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordValid) {
    throw new Error('Invalid email or password');
  }

  const accessToken = generateAccessToken({ userId: user.id, role: user.role });
  const refreshTokenValue = generateRefreshTokenValue();

  // Store refresh token in database with expiry
  await prisma.refreshToken.create({
    data: {
      token: refreshTokenValue,
      userId: user.id,
      expiresAt: addDays(new Date(), 7),
    },
  });

  const safeUser: SafeUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };

  return { accessToken, refreshToken: refreshTokenValue, user: safeUser };
};

export const refreshTokens = async (
  refreshTokenValue: string
): Promise<{ accessToken: string; refreshToken: string; user: SafeUser }> => {
  const stored = await prisma.refreshToken.findUnique({
    where: { token: refreshTokenValue },
    include: { user: { select: safeUserSelect } },
  });

  if (!stored) {
    throw new Error('Invalid refresh token');
  }

  if (stored.expiresAt < new Date()) {
    // Delete expired token
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    throw new Error('Refresh token expired');
  }

  // Refresh token rotation: delete old, create new
  await prisma.refreshToken.delete({ where: { id: stored.id } });

  const newAccessToken = generateAccessToken({
    userId: stored.user.id,
    role: stored.user.role as 'USER' | 'ADMIN',
  });
  const newRefreshToken = generateRefreshTokenValue();

  await prisma.refreshToken.create({
    data: {
      token: newRefreshToken,
      userId: stored.user.id,
      expiresAt: addDays(new Date(), 7),
    },
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: stored.user as SafeUser,
  };
};

export const logoutUser = async (refreshTokenValue: string): Promise<void> => {
  await prisma.refreshToken.deleteMany({
    where: { token: refreshTokenValue },
  });
};

export const getUserById = async (userId: string): Promise<SafeUser | null> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });
  return user as SafeUser | null;
};

export const updateUserProfile = async (
  userId: string,
  data: { name?: string }
): Promise<SafeUser> => {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: safeUserSelect,
  });
  return user as SafeUser;
};
