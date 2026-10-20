import React from 'react';
import { MdSearch, MdClose } from 'react-icons/md';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
  className = '',
}) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange('');
    }
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <MdSearch className="absolute left-3 text-[#64748B] text-lg pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 text-[#64748B] hover:text-[#243047] transition-colors"
          aria-label="Clear search"
        >
          <MdClose className="text-base" />
        </button>
      )}
    </div>
  );
}
