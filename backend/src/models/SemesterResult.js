import mongoose from 'mongoose';

const { Schema } = mongoose;

const subjectResultSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    credits: { type: Number, required: true, default: 3 },
    internalMarks: { type: Number, default: 0 },
    externalMarks: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    grade: { type: String, required: true },
    gradePoint: { type: Number, required: true },
    isPass: { type: Boolean, default: true },
  },
  { _id: false }
);

const semesterResultSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    semester: { type: Number, required: true },
    gradingRule: { type: Schema.Types.ObjectId, ref: 'ExamGradingRule' },
    subjects: [subjectResultSchema],
    totalCredits: { type: Number, default: 0 },
    earnedCredits: { type: Number, default: 0 },
    sgpa: { type: Number, default: 0 },
    arrearCount: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
    publishedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

semesterResultSchema.index({ student: 1, batch: 1, semester: 1 }, { unique: true });

const SemesterResult = mongoose.model('SemesterResult', semesterResultSchema);
export default SemesterResult;
