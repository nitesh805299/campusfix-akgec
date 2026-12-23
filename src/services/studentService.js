import { authApi } from '@/backend';

export const studentService = {
  getProfile: () => authApi.getMe(),
  updateProfile: ({ fullName, phone }) =>
    authApi.updateMe({ full_name: fullName, phone }),
  changePassword: ({ oldPassword, newPassword }) =>
    authApi.changePassword({ old_password: oldPassword, new_password: newPassword }),
};
