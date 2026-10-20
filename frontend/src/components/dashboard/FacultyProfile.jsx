import React from 'react';
import {
  MdBadge,
  MdEmail,
  MdPhone,
  MdCalendarToday,
  MdWorkOutline,
  MdCorporateFare,
} from 'react-icons/md';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2 py-1.5">
      <Icon className="text-[#64748B] text-base mt-0.5 flex-shrink-0" />
      <div className="min-w-0">
        <span className="text-xs text-[#64748B]">{label}: </span>
        <span className="text-xs text-[#243047] font-medium">{value ?? '—'}</span>
      </div>
    </div>
  );
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function FacultyProfile({ faculty = {} }) {
  const {
    name,
    designation,
    department,
    employeeId,
    email,
    phone,
    joiningDate,
    experience,
  } = faculty;

  const initials = getInitials(name ?? 'Faculty');

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-4">
      {/* Avatar + name header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-16 h-16 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-lg font-bold">{initials}</span>
        </div>
        <div>
          <h3 className="font-bold text-[#243047] text-base">{name ?? 'Faculty Name'}</h3>
          {designation && (
            <p className="text-sm text-[#64748B]">{designation}</p>
          )}
          {department && (
            <p className="text-xs text-[#64748B]">{department}</p>
          )}
        </div>
      </div>

      <hr className="border-[#E2E8F0] mb-3" />

      {/* Info rows */}
      <div className="space-y-0.5">
        <InfoRow icon={MdBadge} label="Employee ID" value={employeeId} />
        <InfoRow icon={MdEmail} label="Email" value={email} />
        <InfoRow icon={MdPhone} label="Phone" value={phone} />
        <InfoRow icon={MdCalendarToday} label="Joining Date" value={joiningDate} />
        <InfoRow icon={MdWorkOutline} label="Experience" value={experience ? `${experience} years` : undefined} />
        <InfoRow icon={MdCorporateFare} label="Department" value={department} />
      </div>
    </div>
  );
}
