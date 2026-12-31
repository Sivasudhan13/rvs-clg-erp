import React, { useEffect, useState } from 'react';
import { MdAutoAwesome, MdCalendarViewWeek, MdWarning } from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';
import api from '../../services/api.js';
import * as portalService from '../../services/portalService.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const SAMPLE_TIMETABLE = [
  { day: 'Monday', period: 1, course: { code: 'CS3452', name: 'Theory of Computation' }, faculty: { user: { firstName: 'Dr. Kavitha', lastName: 'R' } }, classroom: 'LH-204' },
  { day: 'Monday', period: 2, course: { code: 'CS3491', name: 'AI & Machine Learning' }, faculty: { user: { firstName: 'Prof. Senthil', lastName: 'K' } }, classroom: 'LH-204' },
  { day: 'Monday', period: 3, course: { code: 'CS3492', name: 'Database Management' }, faculty: { user: { firstName: 'Dr. Priya', lastName: 'M' } }, classroom: 'LH-204' },
  { day: 'Monday', period: 4, course: { code: 'CS3401', name: 'Algorithms' }, faculty: { user: { firstName: 'Prof. Rajesh', lastName: 'V' } }, classroom: 'LH-204' },
  { day: 'Monday', period: 5, course: { code: 'CS3461', name: 'OS Lab' }, faculty: { user: { firstName: 'Prof. Divya', lastName: 'S' } }, classroom: 'CSE-Lab-2' },
  { day: 'Monday', period: 6, course: { code: 'CS3461', name: 'OS Lab' }, faculty: { user: { firstName: 'Prof. Divya', lastName: 'S' } }, classroom: 'CSE-Lab-2' },
  { day: 'Tuesday', period: 1, course: { code: 'CS3491', name: 'AI & Machine Learning' }, faculty: { user: { firstName: 'Prof. Senthil', lastName: 'K' } }, classroom: 'LH-204' },
  { day: 'Tuesday', period: 2, course: { code: 'CS3401', name: 'Algorithms' }, faculty: { user: { firstName: 'Prof. Rajesh', lastName: 'V' } }, classroom: 'LH-204' },
  { day: 'Tuesday', period: 3, course: { code: 'GE3451', name: 'Environmental Sciences' }, faculty: { user: { firstName: 'Dr. Meena', lastName: 'N' } }, classroom: 'LH-204' },
  { day: 'Tuesday', period: 4, course: { code: 'CS3452', name: 'Theory of Computation' }, faculty: { user: { firstName: 'Dr. Kavitha', lastName: 'R' } }, classroom: 'LH-204' },
  { day: 'Tuesday', period: 5, course: { code: 'CS3492', name: 'Database Management' }, faculty: { user: { firstName: 'Dr. Priya', lastName: 'M' } }, classroom: 'LH-204' },
  { day: 'Wednesday', period: 1, course: { code: 'CS3492', name: 'Database Management' }, faculty: { user: { firstName: 'Dr. Priya', lastName: 'M' } }, classroom: 'LH-204' },
  { day: 'Wednesday', period: 2, course: { code: 'CS3452', name: 'Theory of Computation' }, faculty: { user: { firstName: 'Dr. Kavitha', lastName: 'R' } }, classroom: 'LH-204' },
  { day: 'Wednesday', period: 3, course: { code: 'CS3481', name: 'DBMS Lab' }, faculty: { user: { firstName: 'Dr. Priya', lastName: 'M' } }, classroom: 'CSE-Lab-1' },
  { day: 'Wednesday', period: 4, course: { code: 'CS3481', name: 'DBMS Lab' }, faculty: { user: { firstName: 'Dr. Priya', lastName: 'M' } }, classroom: 'CSE-Lab-1' },
  { day: 'Wednesday', period: 5, course: { code: 'CS3401', name: 'Algorithms' }, faculty: { user: { firstName: 'Prof. Rajesh', lastName: 'V' } }, classroom: 'LH-204' },
  { day: 'Wednesday', period: 6, course: { code: 'GE3451', name: 'Environmental Sciences' }, faculty: { user: { firstName: 'Dr. Meena', lastName: 'N' } }, classroom: 'LH-204' },
  { day: 'Thursday', period: 1, course: { code: 'CS3401', name: 'Algorithms' }, faculty: { user: { firstName: 'Prof. Rajesh', lastName: 'V' } }, classroom: 'LH-204' },
  { day: 'Thursday', period: 2, course: { code: 'CS3491', name: 'AI & Machine Learning' }, faculty: { user: { firstName: 'Prof. Senthil', lastName: 'K' } }, classroom: 'LH-204' },
  { day: 'Thursday', period: 3, course: { code: 'CS3452', name: 'Theory of Computation' }, faculty: { user: { firstName: 'Dr. Kavitha', lastName: 'R' } }, classroom: 'LH-204' },
  { day: 'Thursday', period: 4, course: { code: 'CS3492', name: 'Database Management' }, faculty: { user: { firstName: 'Dr. Priya', lastName: 'M' } }, classroom: 'LH-204' },
  { day: 'Thursday', period: 5, course: { code: 'APT-01', name: 'Placement Aptitude' }, faculty: { user: { firstName: 'Training Cell', lastName: '' } }, classroom: 'LH-204' },
  { day: 'Friday', period: 1, course: { code: 'GE3451', name: 'Environmental Sciences' }, faculty: { user: { firstName: 'Dr. Meena', lastName: 'N' } }, classroom: 'LH-204' },
  { day: 'Friday', period: 2, course: { code: 'CS3491', name: 'AI & Machine Learning' }, faculty: { user: { firstName: 'Prof. Senthil', lastName: 'K' } }, classroom: 'LH-204' },
  { day: 'Friday', period: 3, course: { code: 'CS3401', name: 'Algorithms' }, faculty: { user: { firstName: 'Prof. Rajesh', lastName: 'V' } }, classroom: 'LH-204' },
  { day: 'Friday', period: 4, course: { code: 'CS3452', name: 'Theory of Computation' }, faculty: { user: { firstName: 'Dr. Kavitha', lastName: 'R' } }, classroom: 'LH-204' },
  { day: 'Friday', period: 5, course: { code: 'LIB-01', name: 'Library / Seminar' }, faculty: { user: { firstName: 'Dept. Mentor', lastName: '' } }, classroom: 'Central Lib' },
];

export default function Timetable() {
  const { user } = useAuth();
  const canGenerate = ['super_admin', 'admin', 'hod', 'coe_admin'].includes(user?.role);

  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [semester, setSemester] = useState(3);
  const [classroom, setClassroom] = useState('LH-101');
  const [periodsPerDay, setPeriodsPerDay] = useState(6);
  const [entries, setEntries] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    api
      .get('/batches')
      .then((res) => {
        const payload = res?.data?.data;
        const list = Array.isArray(payload) ? payload : payload?.batches || [];
        setBatches(list);
        if (list.length > 0) {
          setSelectedBatch(list[0]._id);
          setSemester(list[0].currentSemester || 3);
        } else {
          setEntries(SAMPLE_TIMETABLE);
        }
      })
      .catch(() => {
        setEntries(SAMPLE_TIMETABLE);
      })
      .finally(() => setLoading(false));
  }, []);

  const fetchTimetable = async (batchId) => {
    if (!batchId) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/academics/timetable', { params: { batch: batchId } });
      const payload = res?.data?.data;
      const list = Array.isArray(payload) ? payload : payload?.timetable || [];
      setEntries(list.length > 0 ? list : SAMPLE_TIMETABLE);
    } catch (err) {
      setEntries(SAMPLE_TIMETABLE);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedBatch) {
      fetchTimetable(selectedBatch);
    }
  }, [selectedBatch]);

  const handleAutoGenerate = async () => {
    if (!selectedBatch) return;
    setGenerating(true);
    setError('');
    setSuccessMsg('');
    setWarnings([]);
    try {
      const res = await portalService.autoGenerateTimetable({
        batchId: selectedBatch,
        semester: Number(semester),
        classroom,
        periodsPerDay: Number(periodsPerDay),
        workingDays: DAYS,
      });
      setEntries(res?.data?.entries || []);
      setWarnings(res?.data?.warnings || []);
      setSuccessMsg(res?.message || 'Clash-free timetable generated!');
    } catch (err) {
      setError(err?.message || 'Failed to generate timetable');
    } finally {
      setGenerating(false);
    }
  };

  const periods = Array.from({ length: Number(periodsPerDay) }, (_, i) => i + 1);
  const getCell = (day, period) =>
    entries.find((e) => e.day === day && Number(e.period) === period);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
            <MdCalendarViewWeek className="text-[#168447]" />
            <span>Timetable Generator Portal</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Automatically generate clash-free class & lab schedules from Admin Subject Plans
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-end gap-4">
        <div className="min-w-[200px] flex-1">
          <label className="block text-xs font-medium text-[#243047] mb-1">Batch / Section</label>
          <select
            value={selectedBatch}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedBatch(id);
              const b = batches.find((x) => x._id === id);
              if (b?.currentSemester) setSemester(b.currentSemester);
            }}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
          >
            {batches.length === 0 && <option value="">No batches found</option>}
            {batches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-28">
          <label className="block text-xs font-medium text-[#243047] mb-1">Semester</label>
          <input
            type="number"
            min={1}
            max={8}
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
        </div>

        <div className="w-32">
          <label className="block text-xs font-medium text-[#243047] mb-1">Classroom</label>
          <input
            type="text"
            value={classroom}
            onChange={(e) => setClassroom(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
          />
        </div>

        <div className="w-32">
          <label className="block text-xs font-medium text-[#243047] mb-1">Periods / Day</label>
          <select
            value={periodsPerDay}
            onChange={(e) => setPeriodsPerDay(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
          >
            <option value={6}>6 Periods</option>
            <option value={7}>7 Periods</option>
            <option value={8}>8 Periods</option>
          </select>
        </div>

        {canGenerate && (
          <button
            type="button"
            disabled={generating || !selectedBatch}
            onClick={handleAutoGenerate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#168447] hover:bg-[#116638] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <MdAutoAwesome className="text-base" />
            <span>{generating ? 'Generating...' : 'Auto-Generate Timetable'}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-4 py-2.5">
          {successMsg}
        </div>
      )}
      {warnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg px-4 py-3 space-y-1">
          <div className="font-semibold flex items-center gap-1.5">
            <MdWarning className="text-base" />
            Scheduling Notices
          </div>
          {warnings.map((w, idx) => (
            <div key={idx}>• {w}</div>
          ))}
        </div>
      )}

      {/* Weekly Grid */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#64748B]">Loading timetable...</div>
        ) : (
          <table className="w-full border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="p-3 text-left text-xs font-semibold text-[#475569] w-28">Day</th>
                {periods.map((p) => (
                  <th key={p} className="p-3 text-center text-xs font-semibold text-[#475569]">
                    Period {p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((day) => (
                <tr key={day} className="border-b border-[#F1F5F9] last:border-0">
                  <td className="p-3 text-xs font-semibold text-[#1E293B] bg-[#F8FAFC]/60">
                    {day}
                  </td>
                  {periods.map((p) => {
                    const cell = getCell(day, p);
                    return (
                      <td key={p} className="p-2 border-l border-[#F1F5F9] align-top min-w-[120px]">
                        {cell ? (
                          <div className="rounded-lg p-2 bg-[#EDF5F0] border border-[#168447]/20">
                            <div className="text-xs font-bold text-[#168447]">
                              {cell.course?.code || 'SUB'}
                            </div>
                            <div className="text-[11px] text-[#1E293B] font-medium line-clamp-1">
                              {cell.course?.name}
                            </div>
                            <div className="text-[10px] text-[#64748B] mt-1">
                              {cell.faculty?.user
                                ? `${cell.faculty.user.firstName} ${cell.faculty.user.lastName}`
                                : ''}
                            </div>
                            {cell.classroom && (
                              <div className="text-[10px] text-[#475569] mt-0.5">
                                {cell.classroom}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center text-[11px] text-[#CBD5E1] py-3">—</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
