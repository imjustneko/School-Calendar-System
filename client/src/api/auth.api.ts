import api from './axios';
import { User, ApiResponse } from '../types';

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface RegisterResponse {
  id: string;
  email: string;
  name: string;
  role: string;
}

export const authApi = {
  register: async (data: { email: string; name: string; password: string }) => {
    const res = await api.post<ApiResponse<RegisterResponse>>('/auth/register', data);
    return res.data;
  },

  login: async (data: { email: string; password: string }) => {
    const res = await api.post<ApiResponse<LoginResponse>>('/auth/login', data);
    return res.data;
  },

  logout: async (refreshToken?: string) => {
    const res = await api.post<ApiResponse<null>>('/auth/logout', { refreshToken });
    return res.data;
  },

  getMe: async () => {
    const res = await api.get<ApiResponse<User>>('/auth/me');
    return res.data;
  },
};
