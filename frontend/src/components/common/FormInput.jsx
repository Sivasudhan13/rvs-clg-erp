import React from 'react';

export default function FormInput({
  label,
  error,
  required = false,
  className = '',
  register,
  name,
  ...rest
}) {
  const inputProps = register && name ? register(name) : {};

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-[#243047]">
          {label}
          {required && <span className="text-[#DC2626] ml-0.5">*</span>}
        </label>
      )}
      <input
        {...inputProps}
        {...rest}
        className={`px-3 py-2 text-sm rounded-lg border bg-white text-[#243047] placeholder:text-[#64748B]
          focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447] transition-colors
          ${error
            ? 'border-[#DC2626] focus:ring-[#DC2626]/30 focus:border-[#DC2626]'
            : 'border-[#E2E8F0]'
          }`}
      />
      {error && (
        <p className="text-xs text-[#DC2626]">{error}</p>
      )}
    </div>
  );
}
