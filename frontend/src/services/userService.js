import api from './api.js';

export const getUsers = (params) =>
  api.get('/users', { params }).then((r) => r.data);

export const getUserById = (id) =>
  api.get(`/users/${id}`).then((r) => r.data);

export const createUser = (data) =>
  api.post('/users', data).then((r) => r.data);

export const updateUser = (id, data) =>
  api.patch(`/users/${id}`, data).then((r) => r.data);

export const toggleStatus = (id) =>
  api.patch(`/users/${id}/status`).then((r) => r.data);

export const updateRole = (id, role) =>
  api.patch(`/users/${id}/role`, { role }).then((r) => r.data);

export const uploadPhoto = (id, formData) =>
  api
    .patch(`/users/${id}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

export const resetCredentials = (id) =>
  api.patch(`/users/${id}/reset-credentials`).then((r) => r.data);
