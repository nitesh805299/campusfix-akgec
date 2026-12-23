import { authApi, normalizeMemberId } from '@/backend';

export const authService = {
  ...authApi,
  normalizeMemberId,
};

export default authService;
