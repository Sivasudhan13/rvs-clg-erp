import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function MissingAttendanceChart({ data = [] }) {
  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-4">
      <h3 className="text-sm font-semibold text-[#243047] mb-4">Missing Attendance</h3>
      {data.length === 0 ? (
        <p className="text-sm text-[#64748B] text-center py-8">No attendance data available.</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            layout="horizontal"
            data={data}
            margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis
              dataKey="course"
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                fontSize: 12,
                border: '1px solid #E2E8F0',
                borderRadius: 6,
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            />
            <Bar dataKey="scheduled" name="Scheduled" fill="#168447" radius={[3, 3, 0, 0]} />
            <Bar dataKey="missing" name="Missing" fill="#DC2626" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
