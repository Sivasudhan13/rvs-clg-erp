import React from 'react';

export default function SelectField({
  label,
  options = [],
  error,
  required = false,
  placeholder = 'Select...',
  register,
  name,
  className = '',
  ...rest
}) {
  const selectProps = register && name ? register(name) : {};

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-[#243047]">
          {label}
          {required && <span className="text-[#DC2626] ml-0.5">*</span>}
        </label>
      )}
      <select
        {...selectProps}
        {...rest}
        className={`px-3 py-2 text-sm rounded-lg border bg-white text-[#243047]
          focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447] transition-colors
          ${error
            ? 'border-[#DC2626] focus:ring-[#DC2626]/30 focus:border-[#DC2626]'
            : 'border-[#E2E8F0]'
          }`}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-xs text-[#DC2626]">{error}</p>
      )}
    </div>
  );
}
