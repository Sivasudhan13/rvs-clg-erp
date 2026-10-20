import api from './api.js';

/**
 * Log in with email and password.
 * @param {{ email: string, password: string }} credentials
 */
export const login = ({ email, password }) =>
  api.post('/auth/login', { email, password }).then((res) => res.data);

/**
 * Log out the current session.
 */
export const logout = () =>
  api.post('/auth/logout').then((res) => res.data);

/**
 * Fetch the currently authenticated user.
 */
export const getMe = () =>
  api.get('/auth/me').then((res) => res.data);

/**
 * Request a temporary password for the given email.
 * @param {string} email
 */
export const forgotPassword = (email) =>
  api.post('/auth/forgot-password', { email }).then((res) => res.data);

/**
 * Change the authenticated user's password.
 * @param {{ oldPassword: string, newPassword: string, confirmPassword: string }} payload
 */
export const changePassword = ({ oldPassword, newPassword, confirmPassword }) =>
  api
    .post('/auth/change-password', { oldPassword, newPassword, confirmPassword })
    .then((res) => res.data);

/**
 * Update the authenticated user's profile.
 * @param {object} data
 */
export const updateProfile = (data) =>
  api.patch('/auth/profile', data).then((res) => res.data);
