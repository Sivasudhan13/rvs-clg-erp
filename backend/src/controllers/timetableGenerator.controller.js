import Timetable from '../models/Timetable.js';
import Batch from '../models/Batch.js';
import ProgramCourse from '../models/ProgramCourse.js';
import Faculty from '../models/Faculty.js';
import AcademicYear from '../models/AcademicYear.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const DEFAULT_PERIOD_TIMES = [
  { period: 1, startTime: '09:00', endTime: '09:50' },
  { period: 2, startTime: '09:50', endTime: '10:40' },
  { period: 3, startTime: '10:55', endTime: '11:45' },
  { period: 4, startTime: '11:45', endTime: '12:35' },
  { period: 5, startTime: '13:30', endTime: '14:20' },
  { period: 6, startTime: '14:20', endTime: '15:10' },
  { period: 7, startTime: '15:20', endTime: '16:10' },
  { period: 8, startTime: '16:10', endTime: '17:00' },
];

/**
 * POST /api/timetable-generator/auto-generate
 * Automatically generates a clash-free timetable for a batch & semester
 * based on ProgramCourse subject plan and Faculty availability.
 */
export const autoGenerateTimetable = asyncHandler(async (req, res) => {
  const {
    batchId,
    semester,
    academicYearId,
    workingDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    periodsPerDay = 6,
    classroom = 'LH-101',
    allocations,
  } = req.body;

  if (!batchId) {
    throw ApiError.badRequest('Batch is required');
  }

  const batch = await Batch.findById(batchId).populate('program');
  if (!batch) {
    throw ApiError.notFound('Batch not found');
  }

  const targetSemester = Number(semester || batch.currentSemester || 1);
  let targetAcademicYearId = academicYearId || batch.academicYear;
  if (!targetAcademicYearId) {
    const currentAY = await AcademicYear.findOne({ isCurrent: true });
    targetAcademicYearId = currentAY?._id;
  }
  if (!targetAcademicYearId) {
    throw ApiError.badRequest('Academic year is required');
  }

  // Build subject-faculty allocations from request OR from ProgramCourse + Faculty
  let subjectPlan = Array.isArray(allocations) && allocations.length > 0 ? allocations : [];

  if (subjectPlan.length === 0) {
    const programCourses = await ProgramCourse.find({
      program: batch.program?._id || batch.program,
      semester: targetSemester,
    }).populate('course');

    if (programCourses.length === 0) {
      throw ApiError.badRequest(
        'No Program-Courses found for this batch/semester. Please configure Program-Courses in Admin Portal first.'
      );
    }

    const deptId = batch.program?.department;
    const facultyList = await Faculty.find(deptId ? { department: deptId } : {}).limit(50);
    if (facultyList.length === 0) {
      throw ApiError.badRequest('No faculty members found to assign to subjects');
    }

    subjectPlan = programCourses
      .filter((pc) => pc.course)
      .map((pc, idx) => {
        const isLab = pc.course.type === 'lab' || pc.course.type === 'practical';
        const credits = Number(pc.course.credits || 3);
        return {
          courseId: pc.course._id.toString(),
          facultyId: facultyList[idx % facultyList.length]._id.toString(),
          hoursPerWeek: isLab ? 2 : Math.max(3, credits),
          isLab,
          courseName: `${pc.course.code} - ${pc.course.name}`,
        };
      });
  }

  // Load existing timetable slots for OTHER batches in this academic year to prevent faculty clashes
  const existingOtherSlots = await Timetable.find({
    academicYear: targetAcademicYearId,
    batch: { $ne: batchId },
    isActive: true,
  });

  const busyFacultySlots = new Set(
    existingOtherSlots.map((s) => `${s.day}|${s.period}|${s.faculty.toString()}`)
  );

  // Grid: grid[day][period] = entry | null
  const grid = {};
  for (const day of workingDays) {
    grid[day] = {};
    for (let p = 1; p <= periodsPerDay; p++) {
      grid[day][p] = null;
    }
  }

  const warnings = [];
  const entriesToInsert = [];

  const getPeriodTiming = (p) =>
    DEFAULT_PERIOD_TIMES.find((t) => t.period === p) || {
      period: p,
      startTime: `${8 + p}:00`,
      endTime: `${8 + p}:50`,
    };

  // 1. Place Lab subjects first (consecutive 2-period blocks)
  const labs = subjectPlan.filter((item) => item.isLab);
  const theories = subjectPlan.filter((item) => !item.isLab);

  for (const lab of labs) {
    let placed = false;
    for (const day of workingDays) {
      if (placed) break;
      for (let p = 1; p < periodsPerDay; p++) {
        const fKey1 = `${day}|${p}|${lab.facultyId}`;
        const fKey2 = `${day}|${p + 1}|${lab.facultyId}`;
        if (!grid[day][p] && !grid[day][p + 1] && !busyFacultySlots.has(fKey1) && !busyFacultySlots.has(fKey2)) {
          const t1 = getPeriodTiming(p);
          const t2 = getPeriodTiming(p + 1);
          grid[day][p] = {
            batch: batchId,
            semester: targetSemester,
            academicYear: targetAcademicYearId,
            day,
            period: p,
            startTime: t1.startTime,
            endTime: t1.endTime,
            course: lab.courseId,
            faculty: lab.facultyId,
            classroom: `${classroom} (Lab)`,
            isActive: true,
          };
          grid[day][p + 1] = {
            batch: batchId,
            semester: targetSemester,
            academicYear: targetAcademicYearId,
            day,
            period: p + 1,
            startTime: t2.startTime,
            endTime: t2.endTime,
            course: lab.courseId,
            faculty: lab.facultyId,
            classroom: `${classroom} (Lab)`,
            isActive: true,
          };
          busyFacultySlots.add(fKey1);
          busyFacultySlots.add(fKey2);
          placed = true;
          break;
        }
      }
    }
    if (!placed) {
      warnings.push(`Could not place 2-period lab block for ${lab.courseName || lab.courseId}`);
    }
  }

  // 2. Distribute Theory subjects evenly across working days
  let dayOffset = 0;
  for (const item of theories) {
    let remaining = Number(item.hoursPerWeek || 3);
    let attempts = 0;
    const maxAttempts = workingDays.length * periodsPerDay * 2;

    while (remaining > 0 && attempts < maxAttempts) {
      const day = workingDays[(dayOffset + attempts) % workingDays.length];
      // Count how many times this course already appears on this day
      const sameCourseToday = Object.values(grid[day]).filter(
        (cell) => cell && cell.course.toString() === item.courseId.toString()
      ).length;

      if (sameCourseToday < 2) {
        for (let p = 1; p <= periodsPerDay; p++) {
          const fKey = `${day}|${p}|${item.facultyId}`;
          if (!grid[day][p] && !busyFacultySlots.has(fKey)) {
            const timing = getPeriodTiming(p);
            grid[day][p] = {
              batch: batchId,
              semester: targetSemester,
              academicYear: targetAcademicYearId,
              day,
              period: p,
              startTime: timing.startTime,
              endTime: timing.endTime,
              course: item.courseId,
              faculty: item.facultyId,
              classroom,
              isActive: true,
            };
            busyFacultySlots.add(fKey);
            remaining--;
            break;
          }
        }
      }
      attempts++;
    }
    dayOffset++;

    if (remaining > 0) {
      warnings.push(
        `${remaining} hour(s) could not be scheduled for ${item.courseName || item.courseId} due to slot/faculty constraints.`
      );
    }
  }

  // Collect all placed entries
  for (const day of workingDays) {
    for (let p = 1; p <= periodsPerDay; p++) {
      if (grid[day][p]) {
        entriesToInsert.push(grid[day][p]);
      }
    }
  }

  // Replace existing timetable for this batch/semester/academicYear
  await Timetable.deleteMany({
    batch: batchId,
    semester: targetSemester,
    academicYear: targetAcademicYearId,
  });

  const inserted = await Timetable.insertMany(entriesToInsert);
  const populated = await Timetable.find({ _id: { $in: inserted.map((e) => e._id) } })
    .populate('course', 'code name type')
    .populate({
      path: 'faculty',
      populate: { path: 'user', select: 'firstName lastName' },
    })
    .sort({ day: 1, period: 1 });

  res.status(201).json({
    success: true,
    message: `Generated ${populated.length} clash-free timetable slots`,
    data: {
      entries: populated,
      warnings,
    },
  });
});
