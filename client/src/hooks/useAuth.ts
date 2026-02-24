import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { useAuthStore } from '../store/authStore';

export const useMe = () => {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.getMe,
    enabled: isAuthenticated,
    select: (data) => data.data,
  });
};

export const useLogin = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      if (data.data) {
        const { accessToken, user } = data.data;
        setAuth(user, accessToken);
        navigate(user.role === 'ADMIN' ? '/admin' : '/dashboard');
      }
    },
  });
};

export const useRegister = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: () => navigate('/login?registered=true'),
  });
};

export const useLogout = () => {
  const navigate = useNavigate();
  const { logout, refreshToken } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(refreshToken || undefined),
    onSettled: () => {
      logout();
      queryClient.clear();
      navigate('/login');
    },
  });
};
