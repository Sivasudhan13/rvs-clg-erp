import React from 'react';

export default function DateFilter({
  label,
  value,
  onChange,
  min,
  max,
  className = '',
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-[#243047]">{label}</label>
      )}
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        className="px-3 py-2 text-sm rounded-lg border border-[#E2E8F0] bg-white text-[#243047]
          focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447] transition-colors"
      />
    </div>
  );
}
