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
  LabelList,
} from 'recharts';

/**
 * Custom label: shows percentage of completed / total.
 */
function PercentLabel({ x, y, width, value, dataKey, data, index }) {
  if (dataKey !== 'completed') return null;
  const row = data?.[index];
  if (!row) return null;
  const total = (row.completed ?? 0) + (row.pending ?? 0);
  if (!total) return null;
  const pct = Math.round((row.completed / total) * 100);
  return (
    <text
      x={x + width / 2}
      y={y - 4}
      textAnchor="middle"
      fontSize={10}
      fill="#64748B"
    >
      {pct}%
    </text>
  );
}

export default function LessonPlanChart({ data = [] }) {
  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-4">
      <h3 className="text-sm font-semibold text-[#243047] mb-4">Lesson Plan Progress</h3>
      {data.length === 0 ? (
        <p className="text-sm text-[#64748B] text-center py-8">No lesson plan data available.</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            data={data}
            margin={{ top: 16, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis
              dataKey="batch"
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
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar dataKey="completed" name="Completed" fill="#168447" radius={[3, 3, 0, 0]}>
              <LabelList
                dataKey="completed"
                content={(props) => <PercentLabel {...props} data={data} />}
              />
            </Bar>
            <Bar dataKey="pending" name="Pending" fill="#94A3B8" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
