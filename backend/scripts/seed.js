import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load .env from backend root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import models
import User from '../src/models/User.js';
import Department from '../src/models/Department.js';
import AcademicYear from '../src/models/AcademicYear.js';
import Regulation from '../src/models/Regulation.js';
import Program from '../src/models/Program.js';
import Batch from '../src/models/Batch.js';
import Student from '../src/models/Student.js';
import Faculty from '../src/models/Faculty.js';
import Course from '../src/models/Course.js';
import ProgramCourse from '../src/models/ProgramCourse.js';
import Section from '../src/models/Section.js';
import LessonPlan from '../src/models/LessonPlan.js';
import Publication from '../src/models/Publication.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/college_erp';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('[Seed] Connected to MongoDB');

    // Check if already seeded
    const existingAdmin = await User.findOne({ email: 'admin@college.edu' });
    if (existingAdmin) {
      console.log('[Seed] Database already seeded. Skipping...');
      console.log('[Seed] To re-seed, manually drop the database first.');
      await mongoose.disconnect();
      return;
    }

    console.log('[Seed] Starting seed...');

    // ─── Departments ──────────────────────────────────────────────
    const departments = await Department.insertMany([
      { name: 'Computer Science and Engineering', code: 'CSE', description: 'CSE Department' },
      {
        name: 'Electronics and Communication Engineering',
        code: 'ECE',
        description: 'ECE Department',
      },
      { name: 'Mechanical Engineering', code: 'MECH', description: 'Mechanical Department' },
    ]);
    const [deptCSE, deptECE, deptMECH] = departments;
    console.log(`[Seed] Created ${departments.length} departments`);

    // ─── Academic Years ───────────────────────────────────────────
    const academicYears = await AcademicYear.insertMany([
      {
        name: '2023-24',
        startDate: new Date('2023-06-01'),
        endDate: new Date('2024-05-31'),
        isCurrent: false,
      },
      {
        name: '2024-25',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2025-05-31'),
        isCurrent: true,
      },
    ]);
    const currentAY = academicYears[1];
    console.log(`[Seed] Created ${academicYears.length} academic years`);

    // ─── Regulation ───────────────────────────────────────────────
    const regulation = await Regulation.create({
      name: 'Regulation 2021',
      year: 2021,
      department: deptCSE._id,
      description: 'Applicable from 2021 batch onwards',
    });

    // ─── Programs ─────────────────────────────────────────────────
    const programs = await Program.insertMany([
      {
        name: 'Bachelor of Engineering - Computer Science',
        code: 'BE-CSE',
        department: deptCSE._id,
        degree: 'B.E.',
        duration: 4,
        regulation: regulation._id,
      },
      {
        name: 'Bachelor of Engineering - Electronics',
        code: 'BE-ECE',
        department: deptECE._id,
        degree: 'B.E.',
        duration: 4,
        regulation: regulation._id,
      },
    ]);
    const [progCSE, progECE] = programs;
    console.log(`[Seed] Created ${programs.length} programs`);

    // ─── Batches ──────────────────────────────────────────────────
    const batches = await Batch.insertMany([
      {
        name: '2021-2025 CSE-A',
        program: progCSE._id,
        academicYear: currentAY._id,
        startYear: 2021,
        endYear: 2025,
        currentSemester: 7,
      },
      {
        name: '2022-2026 CSE-A',
        program: progCSE._id,
        academicYear: currentAY._id,
        startYear: 2022,
        endYear: 2026,
        currentSemester: 5,
      },
      {
        name: '2021-2025 ECE-A',
        program: progECE._id,
        academicYear: currentAY._id,
        startYear: 2021,
        endYear: 2025,
        currentSemester: 7,
      },
    ]);
    const [batch2021CSE, batch2022CSE, batch2021ECE] = batches;
    console.log(`[Seed] Created ${batches.length} batches`);

    // ─── Users: Super Admin ───────────────────────────────────────
    const superAdmin = await User.create({
      firstName: 'System',
      lastName: 'Administrator',
      email: 'admin@college.edu',
      password: 'Admin@123',
      role: 'super_admin',
      userType: 'admin',
      isActive: true,
      employeeId: 'EMP001',
    });
    console.log(`[Seed] Created super admin: ${superAdmin.email}`);

    // ─── Users: Admin ─────────────────────────────────────────────
    const adminUser = await User.create({
      firstName: 'Rajesh',
      lastName: 'Kumar',
      email: 'adminuser@college.edu',
      password: 'Admin@123',
      role: 'admin',
      userType: 'admin',
      department: deptCSE._id,
      isActive: true,
      employeeId: 'EMP002',
      designation: 'Administrative Officer',
    });

    // ─── Users: HODs ──────────────────────────────────────────────
    const hodCSEUser = await User.create({
      firstName: 'Dr. Suresh',
      lastName: 'Ramasamy',
      email: 'hod.cse@college.edu',
      password: 'Faculty@123',
      role: 'hod',
      userType: 'faculty',
      department: deptCSE._id,
      isActive: true,
      employeeId: 'EMP003',
      designation: 'Head of Department',
      prefix: 'Dr.',
      gender: 'Male',
    });

    const hodECEUser = await User.create({
      firstName: 'Dr. Priya',
      lastName: 'Venkatesh',
      email: 'hod.ece@college.edu',
      password: 'Faculty@123',
      role: 'hod',
      userType: 'faculty',
      department: deptECE._id,
      isActive: true,
      employeeId: 'EMP004',
      designation: 'Head of Department',
      prefix: 'Dr.',
      gender: 'Female',
    });

    // Update departments with HOD reference
    await Department.findByIdAndUpdate(deptCSE._id, { head: hodCSEUser._id });
    await Department.findByIdAndUpdate(deptECE._id, { head: hodECEUser._id });

    // ─── Faculty Users and Faculty Docs ──────────────────────────
    const facultyData = [
      {
        user: {
          firstName: 'Anand',
          lastName: 'Krishnamurthy',
          email: 'anand.k@college.edu',
          password: 'Faculty@123',
          role: 'faculty',
          userType: 'faculty',
          department: deptCSE._id,
          employeeId: 'EMP005',
          designation: 'Assistant Professor',
          prefix: 'Mr.',
          gender: 'Male',
        },
        faculty: {
          facultyId: 'FAC001',
          department: deptCSE._id,
          specialization: 'Data Structures and Algorithms',
          qualifications: ['M.Tech (Computer Science)', 'B.E. (CSE)'],
          experience: 8,
          publications: 12,
        },
      },
      {
        user: {
          firstName: 'Meena',
          lastName: 'Subramanian',
          email: 'meena.s@college.edu',
          password: 'Faculty@123',
          role: 'faculty',
          userType: 'faculty',
          department: deptCSE._id,
          employeeId: 'EMP006',
          designation: 'Associate Professor',
          prefix: 'Ms.',
          gender: 'Female',
        },
        faculty: {
          facultyId: 'FAC002',
          department: deptCSE._id,
          specialization: 'Database Management Systems',
          qualifications: ['Ph.D. (Computer Science)', 'M.E.'],
          experience: 15,
          publications: 25,
        },
      },
    ];

    const createdFaculty = [];
    for (const fd of facultyData) {
      const user = await User.create(fd.user);
      const faculty = await Faculty.create({ ...fd.faculty, user: user._id });
      createdFaculty.push({ user, faculty });
    }

    const hodCSEFaculty = await Faculty.create({
      facultyId: 'FAC000',
      user: hodCSEUser._id,
      department: deptCSE._id,
      specialization: 'Software Engineering',
      qualifications: ['Ph.D.', 'M.Tech'],
      experience: 20,
      publications: 30,
    });

    console.log(`[Seed] Created ${createdFaculty.length + 1} faculty members`);

    // ─── Courses ──────────────────────────────────────────────────
    const courses = await Course.insertMany([
      {
        code: 'CS301',
        name: 'Data Structures and Algorithms',
        department: deptCSE._id,
        credits: 4,
        type: 'theory',
      },
      {
        code: 'CS302',
        name: 'Database Management Systems',
        department: deptCSE._id,
        credits: 3,
        type: 'theory',
      },
      {
        code: 'CS303',
        name: 'Operating Systems',
        department: deptCSE._id,
        credits: 3,
        type: 'theory',
      },
      {
        code: 'CS304',
        name: 'Computer Networks',
        department: deptCSE._id,
        credits: 3,
        type: 'theory',
      },
      {
        code: 'CS305L',
        name: 'Database Lab',
        department: deptCSE._id,
        credits: 2,
        type: 'lab',
      },
    ]);
    console.log(`[Seed] Created ${courses.length} courses`);

    // ─── ProgramCourses ───────────────────────────────────────────
    await ProgramCourse.insertMany([
      { program: progCSE._id, course: courses[0]._id, semester: 3 },
      { program: progCSE._id, course: courses[1]._id, semester: 3 },
      { program: progCSE._id, course: courses[2]._id, semester: 4 },
      { program: progCSE._id, course: courses[3]._id, semester: 5 },
      { program: progCSE._id, course: courses[4]._id, semester: 3 },
    ]);

    // ─── Sections ─────────────────────────────────────────────────
    const sections = await Section.insertMany([
      { name: 'CSE-A', departmentId: deptCSE._id, capacity: 60 },
      { name: 'CSE-B', departmentId: deptCSE._id, capacity: 60 },
      { name: 'ECE-A', departmentId: deptECE._id, capacity: 60 },
    ]);
    console.log(`[Seed] Created ${sections.length} sections`);

    // ─── Students ─────────────────────────────────────────────────
    const studentNames = [
      { first: 'Arun', last: 'Selvam', gender: 'Male' },
      { first: 'Bharathi', last: 'Natarajan', gender: 'Female' },
      { first: 'Chandru', last: 'Murugan', gender: 'Male' },
      { first: 'Divya', last: 'Rajan', gender: 'Female' },
      { first: 'Eswaran', last: 'Pandian', gender: 'Male' },
      { first: 'Fathima', last: 'Begum', gender: 'Female' },
      { first: 'Gopal', last: 'Krishnan', gender: 'Male' },
      { first: 'Hema', last: 'Sundaram', gender: 'Female' },
      { first: 'Ilango', last: 'Siva', gender: 'Male' },
      { first: 'Jayalakshmi', last: 'Mohan', gender: 'Female' },
      { first: 'Karthik', last: 'Rajendran', gender: 'Male' },
      { first: 'Lavanya', last: 'Suresh', gender: 'Female' },
      { first: 'Manikandan', last: 'Balasubramaniam', gender: 'Male' },
      { first: 'Nirmala', last: 'Venkatesan', gender: 'Female' },
      { first: 'Oviya', last: 'Palani', gender: 'Female' },
      { first: 'Prabhu', last: 'Shanmugam', gender: 'Male' },
      { first: 'Ramya', last: 'Annamalai', gender: 'Female' },
      { first: 'Senthil', last: 'Periyasamy', gender: 'Male' },
      { first: 'Thenmozhi', last: 'Durai', gender: 'Female' },
      { first: 'Uma', last: 'Maheshwari', gender: 'Female' },
    ];

    const createdStudents = [];
    for (let i = 0; i < studentNames.length; i++) {
      const { first, last, gender } = studentNames[i];
      const idx = String(i + 1).padStart(3, '0');
      const email = `${first.toLowerCase()}.${last.toLowerCase()}@student.college.edu`;
      const batch = i < 10 ? batch2021CSE : batch2022CSE;
      const year = i < 10 ? '21' : '22';

      const user = await User.create({
        firstName: first,
        lastName: last,
        email,
        password: 'Student@123',
        role: 'student',
        userType: 'student',
        gender,
        department: deptCSE._id,
      });

      const student = await Student.create({
        studentId: `STU${year}${idx}`,
        user: user._id,
        batch: batch._id,
        rollNumber: `${year}CSE${idx}`,
        admissionNumber: `ADM${year}${idx}`,
        admissionDate: new Date(`20${year}-06-15`),
        status: 'active',
      });

      createdStudents.push({ user, student });
    }
    console.log(`[Seed] Created ${createdStudents.length} students`);

    // ─── Lesson Plans ─────────────────────────────────────────────
    const fac1 = createdFaculty[0].faculty;
    await LessonPlan.insertMany([
      {
        faculty: fac1._id,
        course: courses[0]._id,
        batch: batch2021CSE._id,
        academicYear: currentAY._id,
        semester: 7,
        unitNumber: 1,
        unitTitle: 'Introduction to Data Structures',
        topics: [
          { title: 'Arrays and Linked Lists', status: 'completed', completedDate: new Date('2024-07-10') },
          { title: 'Stacks and Queues', status: 'completed', completedDate: new Date('2024-07-17') },
          { title: 'Trees', status: 'planned', plannedDate: new Date('2024-07-24') },
        ],
        totalHours: 12,
        completedHours: 8,
      },
      {
        faculty: fac1._id,
        course: courses[0]._id,
        batch: batch2021CSE._id,
        academicYear: currentAY._id,
        semester: 7,
        unitNumber: 2,
        unitTitle: 'Sorting and Searching Algorithms',
        topics: [
          { title: 'Bubble Sort, Selection Sort', status: 'planned', plannedDate: new Date('2024-08-01') },
          { title: 'Quick Sort, Merge Sort', status: 'planned', plannedDate: new Date('2024-08-08') },
        ],
        totalHours: 10,
        completedHours: 0,
      },
    ]);
    console.log('[Seed] Created lesson plans');

    // ─── Publications ─────────────────────────────────────────────
    await Publication.insertMany([
      {
        faculty: fac1._id,
        title: 'Efficient Graph Algorithms for Large-Scale Networks',
        publicationType: 'article',
        publicationDate: new Date('2023-03-15'),
        publisher: 'IEEE Transactions on Computers',
      },
      {
        faculty: fac1._id,
        title: 'Machine Learning Approaches in Anomaly Detection',
        publicationType: 'conference',
        publicationDate: new Date('2023-11-20'),
        publisher: 'International Conference on AI',
      },
      {
        faculty: createdFaculty[1].faculty._id,
        title: 'NoSQL Databases: Performance Analysis',
        publicationType: 'article',
        publicationDate: new Date('2024-01-10'),
        publisher: 'ACM SIGMOD',
      },
    ]);
    console.log('[Seed] Created publications');

    console.log('\n[Seed] ✅ Seeding completed successfully!');
    console.log('────────────────────────────────────');
    console.log('Login credentials:');
    console.log('  Super Admin: admin@college.edu / Admin@123');
    console.log('  Admin:       adminuser@college.edu / Admin@123');
    console.log('  HOD (CSE):   hod.cse@college.edu / Faculty@123');
    console.log('  Faculty:     anand.k@college.edu / Faculty@123');
    console.log('  Student:     arun.selvam@student.college.edu / Student@123');
    console.log('────────────────────────────────────\n');
  } catch (err) {
    console.error('[Seed] ❌ Seeding failed:', err.message);
    if (err.stack) console.error(err.stack);
  } finally {
    await mongoose.disconnect();
    console.log('[Seed] Disconnected from MongoDB');
  }
}

seed();
