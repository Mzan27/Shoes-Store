import { authService } from './auth.service.js';
import { sendCreated, sendError, sendSuccess } from '../../shared/utils/apiResponse.js';

export const authController = {
  async register(req, res) {
    const result = await authService.register(req.validated);
    return sendCreated(res, result, 'ចុះឈ្មោះគណនីបានជោគជ័យ (Registered successfully)');
  },

  async login(req, res) {
    const result = await authService.login(req.validated);
    if (!result) {
      return sendError(res, 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ (Invalid credentials)', 401);
    }
    return sendSuccess(res, result, 'ចូលគណនីបានជោគជ័យ (Logged in successfully)');
  },

  async googleLogin(req, res) {
    const result = await authService.loginWithGoogle(req.validated);
    if (!result) {
      return sendError(res, 'ការផ្ទៀងផ្ទាត់គណនី Google មិនត្រឹមត្រូវ (Invalid Google token)', 401);
    }
    return sendSuccess(res, result, 'ចូលគណនីតាម Google បានជោគជ័យ (Google sign-in successful)');
  },

  async me(req, res) {
    const user = await authService.getMe(req.user.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }
    return sendSuccess(res, { user });
  },

  async logout(_req, res) {
    return sendSuccess(res, null, 'បានចាកចេញពីគណនី (Logged out successfully)');
  },
};
