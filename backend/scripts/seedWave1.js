import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../src/models/User.js';
import Student from '../src/models/Student.js';
import Parent from '../src/models/Parent.js';
import Notice from '../src/models/Notice.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/college_erp';

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email });
  if (!user) {
    user = await User.create(data);
    console.log(`[SeedWave1] Created user: ${data.email} (${data.role})`);
  }
  return user;
}

async function seedWave1() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('[SeedWave1] Connected to MongoDB');

    const superAdmin = await User.findOne({ email: 'admin@college.edu' });

    const principal = await upsertUser({
      firstName: 'Dr. Ramesh',
      lastName: 'Babu',
      email: 'principal@college.edu',
      password: 'Admin@123',
      role: 'principal',
      userType: 'admin',
      employeeId: 'EMP101',
      designation: 'Principal',
    });

    await upsertUser({
      firstName: 'Dr. Kavitha',
      lastName: 'Natarajan',
      email: 'coe@college.edu',
      password: 'Admin@123',
      role: 'coe_admin',
      userType: 'admin',
      employeeId: 'EMP102',
      designation: 'Controller of Examinations',
    });

    await upsertUser({
      firstName: 'Senthil',
      lastName: 'Nathan',
      email: 'admission@college.edu',
      password: 'Admin@123',
      role: 'admission_admin',
      userType: 'staff',
      employeeId: 'EMP103',
      designation: 'Admission Officer',
    });

    await upsertUser({
      firstName: 'Lakshmi',
      lastName: 'Narayanan',
      email: 'accounts@college.edu',
      password: 'Admin@123',
      role: 'accounts_admin',
      userType: 'staff',
      employeeId: 'EMP104',
      designation: 'Accounts Officer',
    });

    await upsertUser({
      firstName: 'Aravind',
      lastName: 'Swamy',
      email: 'placement@college.edu',
      password: 'Admin@123',
      role: 'placement_officer',
      userType: 'staff',
      employeeId: 'EMP105',
      designation: 'Placement Officer',
    });

    // Parent account linked to first seeded student (Arun Selvam)
    const parentUser = await upsertUser({
      firstName: 'Selvam',
      lastName: 'Murugan',
      email: 'parent.selvam@college.edu',
      password: 'Parent@123',
      role: 'parent',
      userType: 'staff',
    });

    const firstStudent = await Student.findOne().sort({ createdAt: 1 });
    if (firstStudent) {
      const existingParent = await Parent.findOne({ user: parentUser._id });
      if (!existingParent) {
        await Parent.create({
          user: parentUser._id,
          students: [firstStudent._id],
          relation: 'Father',
          occupation: 'Business',
          phone: '9876543210',
          address: 'SET Campus Road, Coimbatore, Tamil Nadu',
        });
        console.log('[SeedWave1] Linked Parent to student:', firstStudent.registerNumber);
      }
    }

    // Sample Internal Notices
    const existingNotices = await Notice.countDocuments();
    if (existingNotices === 0 && (principal || superAdmin)) {
      const publisher = principal?._id || superAdmin._id;
      await Notice.insertMany([
        {
          title: 'Anna University Nov/Dec Examination Registration Open',
          content:
            'All B.E./B.Tech students are informed that University Examination registration and arrear fee verification starts this Monday. Ensure 75% attendance eligibility.',
          category: 'Examination',
          targetRoles: ['all'],
          publishedBy: publisher,
        },
        {
          title: 'Faculty Lesson Plan & Video Upload Reminder',
          content:
            'All department faculty members are requested to upload Unit 1–3 lecture notes and video links in the Staff Portal before Friday.',
          category: 'Academic',
          targetRoles: ['hod', 'faculty'],
          publishedBy: publisher,
        },
        {
          title: 'Campus Placement Drive — TCS & Zoho Pre-Placement Talk',
          content:
            'Final year students with CGPA >= 7.0 and zero standing arrears are eligible to register through the Placement Cell.',
          category: 'Placement',
          targetRoles: ['student', 'parent', 'hod'],
          publishedBy: publisher,
        },
      ]);
      console.log('[SeedWave1] Created 3 sample notices');
    }

    await mongoose.disconnect();
    console.log('[SeedWave1] Done');
  } catch (err) {
    console.error('[SeedWave1] Error:', err);
    process.exit(1);
  }
}

seedWave1();
