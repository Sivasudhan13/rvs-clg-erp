import Student from '../models/Student.js';
import User from '../models/User.js';

/**
 * Generate a unique student ID: ST + 2-digit year + 4-digit zero-padded sequence.
 * Sequence is derived from the highest existing studentId matching `ST<year>####`.
 * @returns {Promise<string>} e.g. "ST240001"
 */
export async function generateStudentId() {
  const yy = String(new Date().getFullYear()).slice(-2);
  const re = new RegExp(`^ST${yy}\\d{4}$`);
  const docs = await Student.find({ studentId: re }).sort({ studentId: -1 }).limit(1);
  let seq = 1;
  if (docs.length) {
    seq = parseInt(docs[0].studentId.slice(-4), 10) + 1;
  }
  return `ST${yy}${String(seq).padStart(4, '0')}`;
}

/**
 * Generate a unique employee ID: EMP + 4-digit zero-padded sequence.
 * Sequence is derived from the highest existing User.employeeId matching `EMP####`.
 * @returns {Promise<string>} e.g. "EMP0001"
 */
export async function generateEmployeeId() {
  const re = /^EMP\d{4}$/;
  const docs = await User.find({ employeeId: re }).sort({ employeeId: -1 }).limit(1);
  let seq = 1;
  if (docs.length) {
    seq = parseInt(docs[0].employeeId.slice(-4), 10) + 1;
  }
  return `EMP${String(seq).padStart(4, '0')}`;
}
