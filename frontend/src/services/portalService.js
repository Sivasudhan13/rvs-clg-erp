import api from './api.js';

export const getStudyMaterials = (params = {}) =>
  api.get('/portal/study-materials', { params }).then((res) => res.data);

export const createStudyMaterial = (data) =>
  api.post('/portal/study-materials', data).then((res) => res.data);

export const deleteStudyMaterial = (id) =>
  api.delete(`/portal/study-materials/${id}`).then((res) => res.data);

export const getAssignments = (params = {}) =>
  api.get('/portal/assignments', { params }).then((res) => res.data);

export const createAssignment = (data) =>
  api.post('/portal/assignments', data).then((res) => res.data);

export const submitAssignment = (id, data) =>
  api.post(`/portal/assignments/${id}/submit`, data).then((res) => res.data);

export const gradeAssignmentSubmission = (id, subId, data) =>
  api
    .patch(`/portal/assignments/${id}/submissions/${subId}/grade`, data)
    .then((res) => res.data);

export const autoGenerateTimetable = (data) =>
  api.post('/timetable-generator/auto-generate', data).then((res) => res.data);

// Wave 1: Parent Portal, Notice Board, Certificates, Role Permissions
export const getParentOverview = () =>
  api.get('/parent/overview').then((res) => res.data);

export const getNotices = (params = {}) =>
  api.get('/notices', { params }).then((res) => res.data);

export const createNotice = (data) =>
  api.post('/notices', data).then((res) => res.data);

export const toggleArchiveNotice = (id) =>
  api.patch(`/notices/${id}/archive`).then((res) => res.data);

export const getCertificates = (params = {}) =>
  api.get('/certificates', { params }).then((res) => res.data);

export const requestCertificate = (data) =>
  api.post('/certificates', data).then((res) => res.data);

export const updateCertificateStatus = (id, data) =>
  api.patch(`/certificates/${id}/status`, data).then((res) => res.data);

export const getMyLogs = () =>
  api.get('/my-logs').then((res) => res.data);

export const getAbsenceLogs = (params = {}) =>
  api.get('/absence-logs', { params }).then((res) => res.data);

export const submitAbsenceReason = (id, data) =>
  api.patch(`/absence-logs/${id}/reason`, data).then((res) => res.data);

export const reviewAbsenceLog = (id, data) =>
  api.patch(`/absence-logs/${id}/review`, data).then((res) => res.data);

export const getQuestions = (params = {}) =>
  api.get('/portal/question-bank', { params }).then((res) => res.data);

export const createQuestion = (data) =>
  api.post('/portal/question-bank', data).then((res) => res.data);

export const deleteQuestion = (id) =>
  api.delete(`/portal/question-bank/${id}`).then((res) => res.data);
