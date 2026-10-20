import api from './api.js';

export const getDepartments = (params) =>
  api.get('/departments', { params }).then((r) => r.data);

export const getDepartmentById = (id) =>
  api.get(`/departments/${id}`).then((r) => r.data);

export const createDepartment = (data) =>
  api.post('/departments', data).then((r) => r.data);

export const updateDepartment = (id, data) =>
  api.patch(`/departments/${id}`, data).then((r) => r.data);

export const toggleStatus = (id) =>
  api.patch(`/departments/${id}/status`).then((r) => r.data);
