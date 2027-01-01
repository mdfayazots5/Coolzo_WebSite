import apiClient from './apiClient';
import { tokenStorage } from './tokenStorage';
import type {
  AuthTokenResponse,
  CurrentUserResponse,
  CustomerProfileResponse,
} from '../types/auth';

/**
 * AuthService — all calls go to the backend JWT auth endpoints.
 * Firebase has been removed.
 */
export const AuthService = {
  /**
   * Sign in with mobile number and password.
   * Stores tokens and returns the current user.
   */
  async login(mobileNumber: string, password: string): Promise<CurrentUserResponse> {
    const tokenData: AuthTokenResponse = await apiClient.post('/api/auth/login', {
      userNameOrEmail: mobileNumber,
      password,
    });

    tokenStorage.setTokens(tokenData.accessToken, tokenData.refreshToken);
    return AuthService.getMe();
  },

  /** Create a customer account with a password. Sign in with login() afterwards. */
  async register(customerName: string, mobileNumber: string, password: string): Promise<void> {
    // several database round trips: allow longer than the default timeout
    await apiClient.post('/api/auth/register', { customerName, mobileNumber, password }, { timeout: 30000 });
  },

  /**
   * Fetch the currently authenticated user from the backend.
   */
  async getMe(): Promise<CurrentUserResponse> {
    return apiClient.get('/api/auth/me');
  },

  /**
   * Log the current user out and clear all stored tokens.
   */
  async logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (refreshToken) {
      try {
        await apiClient.post('/api/auth/logout', { refreshToken });
      } catch {
        // Proceed with local logout even if the server call fails
      }
    }
    tokenStorage.clear();
  },

  /**
   * Trigger a forgot-password email / SMS.
   */
  async forgotPassword(loginId: string): Promise<void> {
    await apiClient.post('/api/auth/forgot-password', { loginId });
  },

  /**
   * Reset password using the token from the forgot-password email.
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/api/auth/reset-password', { token, password: newPassword });
  },

  /**
   * Change password for the currently logged-in customer.
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.post('/api/auth/change-password', {
      currentPassword,
      newPassword,
    });
  },

  /**
   * Fetch the full customer profile (separate from the auth identity).
   */
  async getProfile(): Promise<CustomerProfileResponse> {
    return apiClient.get('/api/customers/me/profile');
  },
};
