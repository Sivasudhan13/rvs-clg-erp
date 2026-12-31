import mongoose from 'mongoose';

const { Schema } = mongoose;

const mentoringRecordSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    semester: { type: Number, default: 1 },
    mentoringDate: { type: Date, default: Date.now },
    attendancePercentage: { type: Number },
    arrearCount: { type: Number, default: 0 },
    skills: { type: String, trim: true },
    studentGoals: { type: String, trim: true },
    actionTaken: { type: String, trim: true },
    followUpDate: { type: Date },
    // Confidential: visible ONLY to assigned Mentor, Principal, and Super Admin
    confidentialNotes: { type: String, trim: true },
  },
  { timestamps: true }
);

const MentoringRecord = mongoose.model('MentoringRecord', mentoringRecordSchema);
export default MentoringRecord;
