import React from 'react';
import { MdTrendingUp, MdTrendingDown } from 'react-icons/md';

export default function StatCard({ icon, title, value, subtitle, trend }) {
  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-4">
      <div className="flex items-start justify-between">
        {/* Icon */}
        {icon && (
          <div className="w-10 h-10 rounded-full bg-[#168447]/10 flex items-center justify-center flex-shrink-0">
            {React.isValidElement(icon) ? (
              icon
            ) : (
              <span className="text-[#168447] text-xl">{icon}</span>
            )}
          </div>
        )}

        {/* Trend badge */}
        {trend && (
          <div
            className={`flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full
              ${trend.direction === 'up' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}
          >
            {trend.direction === 'up' ? (
              <MdTrendingUp className="text-sm" />
            ) : (
              <MdTrendingDown className="text-sm" />
            )}
            {trend.value}
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="text-xs text-[#64748B] font-medium">{title}</p>
        <p className="text-2xl font-bold text-[#243047] mt-0.5">{value}</p>
        {subtitle && (
          <p className="text-xs text-[#64748B] mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
