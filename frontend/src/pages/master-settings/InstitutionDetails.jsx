import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { MdSave, MdRefresh, MdInfo } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { useToast } from '../../hooks/useToast.jsx';

const STORAGE_KEY = 'erp_institution_settings';

const inputCls = (hasError) =>
  `w-full px-3 py-2 text-sm border rounded-lg bg-white text-[#243047] placeholder-[#64748B]
   focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]
   ${hasError ? 'border-red-400' : 'border-[#E2E8F0]'}`;

const Field = ({ label, required, children }) => (
  <div>
    <label className="block text-xs font-medium text-[#64748B] mb-1">
      {label}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

const SectionTitle = ({ children }) => (
  <h3 className="text-sm font-semibold text-[#243047] bg-[#F5F7F8] border border-[#E2E8F0] rounded px-3 py-2 mb-4">
    {children}
  </h3>
);

export default function InstitutionDetails() {
  const { toast } = useToast();
  const [logoPreview, setLogoPreview] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        reset(data);
        if (data.logoUrl) setLogoPreview(data.logoUrl);
      }
    } catch (_) {}
  }, [reset]);

  const onSubmit = (data) => {
    const payload = { ...data, logoUrl: logoPreview ?? '' };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    toast.success('Institution details saved successfully.');
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setLogoPreview(null);
    reset({});
    toast.info('Institution settings reset.');
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setLogoPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div>
      <PageHeader
        title="Institution Details"
        subtitle="Configure your institution information"
      />

      {/* Info Banner */}
      <div className="flex items-start gap-2.5 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 mb-5 text-sm text-yellow-800">
        <MdInfo className="text-yellow-600 text-lg flex-shrink-0 mt-0.5" />
        <p>
          These settings are stored locally in your browser. A database-backed configuration will be available in a future release.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Basic Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Institution Name" required>
              <input type="text" {...register('name')} className={inputCls(false)} placeholder="e.g. RVS College of Engineering" />
            </Field>
            <Field label="Short Name">
              <input type="text" {...register('shortName')} className={inputCls(false)} placeholder="e.g. RVSCET" />
            </Field>
            <Field label="Established Year">
              <input type="number" {...register('establishedYear')} className={inputCls(false)} placeholder="e.g. 1997" min="1800" max="2099" />
            </Field>
            <Field label="Affiliation">
              <input type="text" {...register('affiliation')} className={inputCls(false)} placeholder="e.g. Anna University" />
            </Field>
            <Field label="NAAC Grade">
              <input type="text" {...register('naacGrade')} className={inputCls(false)} placeholder="e.g. A+" maxLength={3} />
            </Field>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Contact & Address</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Address">
              <input type="text" {...register('address')} className={inputCls(false)} placeholder="Street address" />
            </Field>
            <Field label="City">
              <input type="text" {...register('city')} className={inputCls(false)} placeholder="City" />
            </Field>
            <Field label="State">
              <input type="text" {...register('state')} className={inputCls(false)} placeholder="State" />
            </Field>
            <Field label="PIN Code">
              <input type="text" {...register('pin')} className={inputCls(false)} placeholder="6-digit PIN" maxLength={6} />
            </Field>
            <Field label="Phone">
              <input type="tel" {...register('phone')} className={inputCls(false)} placeholder="0422-000000" />
            </Field>
            <Field label="Email">
              <input type="email" {...register('email')} className={inputCls(false)} placeholder="info@college.edu" />
            </Field>
            <Field label="Website">
              <input type="url" {...register('website')} className={inputCls(false)} placeholder="https://college.edu" />
            </Field>
          </div>
        </div>

        {/* Logo */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Institution Logo</SectionTitle>
          <div className="flex items-center gap-4">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Logo preview"
                className="w-16 h-16 object-contain border border-[#E2E8F0] rounded-lg bg-[#F5F7F8]"
              />
            ) : (
              <div className="w-16 h-16 border-2 border-dashed border-[#E2E8F0] rounded-lg flex items-center justify-center bg-[#F5F7F8]">
                <span className="text-xs text-[#64748B]">No Logo</span>
              </div>
            )}
            <label className="cursor-pointer">
              <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-[#168447]/10 text-[#168447] hover:bg-[#168447]/20 transition-colors">
                Upload Logo
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
              />
            </label>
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
