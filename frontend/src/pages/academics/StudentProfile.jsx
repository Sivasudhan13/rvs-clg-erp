import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MdArrowBack, MdPerson } from 'react-icons/md';
import api from '../../services/api.js';

export default function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/academics/students/${id}`)
      .then((res) => setStudent(res?.data?.data?.student || res?.data?.data || null))
      .catch((err) => setError(err?.message || 'Failed to load student profile'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-sm text-[#64748B]">Loading student profile...</div>;
  if (error) return <div className="p-6 text-sm text-red-600">{error}</div>;
  if (!student) return <div className="p-6 text-sm text-[#64748B]">Student not found.</div>;

  return (
    <div className="space-y-6">
      <Link
        to="/academics/students"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#168447] hover:underline"
      >
        <MdArrowBack /> Back to Student List
      </Link>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-[#EDF5F0] text-[#168447] flex items-center justify-center">
          <MdPerson className="text-3xl" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#1E293B]">
            {student.user?.firstName} {student.user?.lastName}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            ID: {student.studentId} · Roll No: {student.rollNumber} · Admission No: {student.admissionNumber || '—'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2 text-xs">
          <h2 className="text-sm font-semibold text-[#243047] mb-2">Academic Information</h2>
          <div><strong>Batch:</strong> {student.batch?.name || '—'}</div>
          <div><strong>Current Semester:</strong> {student.batch?.currentSemester || '—'}</div>
          <div><strong>Status:</strong> <span className="capitalize">{student.status}</span></div>
          <div><strong>Blood Group:</strong> {student.bloodGroup || '—'}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2 text-xs">
          <h2 className="text-sm font-semibold text-[#243047] mb-2">Parent & Contact Details</h2>
          <div><strong>Email:</strong> {student.user?.email || '—'}</div>
          <div><strong>Guardian Name:</strong> {student.guardianName || '—'}</div>
          <div><strong>Guardian Phone:</strong> {student.guardianPhone || '—'}</div>
          <div><strong>Address:</strong> {student.address || '—'}</div>
        </div>
      </div>
    </div>
  );
}
