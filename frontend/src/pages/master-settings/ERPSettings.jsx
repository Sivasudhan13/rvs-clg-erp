import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { MdSave, MdRefresh, MdInfo } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { useToast } from '../../hooks/useToast.jsx';

const STORAGE_KEY = 'erp_base_settings';

const inputCls =
  `w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
   placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]`;

const Field = ({ label, children }) => (
  <div>
    <label className="block text-xs font-medium text-[#64748B] mb-1">{label}</label>
    {children}
  </div>
);

const SectionTitle = ({ children }) => (
  <h3 className="text-sm font-semibold text-[#243047] bg-[#F5F7F8] border border-[#E2E8F0] rounded px-3 py-2 mb-4">
    {children}
  </h3>
);

export default function ERPSettings() {
  const { toast } = useToast();
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) reset(JSON.parse(saved));
    } catch (_) {}
  }, [reset]);

  const onSubmit = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    toast.success('ERP settings saved successfully.');
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    reset({});
    toast.info('ERP settings reset to defaults.');
  };

  return (
    <div>
      <PageHeader title="ERP Base Settings" subtitle="Configure academic and system preferences" />

      {/* Info Banner */}
      <div className="flex items-start gap-2.5 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 mb-5 text-sm text-yellow-800">
        <MdInfo className="text-yellow-600 text-lg flex-shrink-0 mt-0.5" />
        <p>
          These settings are stored locally in your browser. Database-backed configuration will be available in a future release.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Academic Settings */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Academic Settings</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Current Academic Year">
              <input type="text" {...register('academicYear')} className={inputCls} placeholder="e.g. 2024–2025" />
            </Field>
            <Field label="Current Semester">
              <select {...register('currentSemester')} className={inputCls}>
                <option value="">Select</option>
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>Semester {i + 1}</option>
                ))}
              </select>
            </Field>
            <Field label="Minimum Attendance (%)">
              <input type="number" {...register('minAttendance')} className={inputCls} placeholder="75" min="0" max="100" />
            </Field>
            <Field label="Grading System">
              <select {...register('gradingSystem')} className={inputCls}>
                <option value="">Select</option>
                <option value="10-point">10-Point GPA</option>
                <option value="letter">Letter Grade</option>
                <option value="percentage">Percentage</option>
              </select>
            </Field>
          </div>
        </div>

        {/* System Settings */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>System Settings</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Date Format">
              <select {...register('dateFormat')} className={inputCls}>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </Field>
            <Field label="Timezone">
              <select {...register('timezone')} className={inputCls}>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
              </select>
            </Field>
            <Field label="Session Timeout (minutes)">
              <input type="number" {...register('sessionTimeout')} className={inputCls} placeholder="30" min="5" max="1440" />
            </Field>
          </div>
        </div>

        {/* Email Settings */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Email Settings</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="SMTP Host">
              <input type="text" {...register('smtpHost')} className={inputCls} placeholder="smtp.gmail.com" />
            </Field>
            <Field label="SMTP Port">
              <input type="number" {...register('smtpPort')} className={inputCls} placeholder="587" />
            </Field>
            <Field label="SMTP Username">
              <input type="email" {...register('smtpUser')} className={inputCls} placeholder="noreply@college.edu" />
            </Field>
            <Field label="From Name">
              <input type="text" {...register('emailFromName')} className={inputCls} placeholder="RVS ERP" />
            </Field>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pb-4">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#168447] text-white
              rounded-lg hover:bg-[#116638] transition-colors"
          >
            <MdSave className="text-base" />
            Save Settings
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#E2E8F0]
              text-[#64748B] rounded-lg hover:bg-[#F5F7F8] transition-colors"
          >
            <MdRefresh className="text-base" />
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}
