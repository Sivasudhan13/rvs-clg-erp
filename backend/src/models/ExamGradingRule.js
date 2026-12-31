import mongoose from 'mongoose';

const { Schema } = mongoose;

const gradeSlabSchema = new Schema(
  {
    grade: { type: String, required: true, trim: true }, // O, A+, A, B+, B, C, RA
    minScore: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    gradePoint: { type: Number, required: true },
    isPass: { type: Boolean, default: true },
  },
  { _id: false }
);

const examGradingRuleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true }, // e.g. "Anna Univ R2021"
    regulation: { type: Schema.Types.ObjectId, ref: 'Regulation' },
    internalWeightage: { type: Number, default: 40 },
    externalWeightage: { type: Number, default: 60 },
    passPercentage: { type: Number, default: 50 },
    minAttendancePercentage: { type: Number, default: 75 },
    gradeSlabs: {
      type: [gradeSlabSchema],
      default: [
        { grade: 'O', minScore: 91, maxScore: 100, gradePoint: 10, isPass: true },
        { grade: 'A+', minScore: 81, maxScore: 90, gradePoint: 9, isPass: true },
        { grade: 'A', minScore: 71, maxScore: 80, gradePoint: 8, isPass: true },
        { grade: 'B+', minScore: 61, maxScore: 70, gradePoint: 7, isPass: true },
        { grade: 'B', minScore: 56, maxScore: 60, gradePoint: 6, isPass: true },
        { grade: 'C', minScore: 50, maxScore: 55, gradePoint: 5, isPass: true },
        { grade: 'RA', minScore: 0, maxScore: 49, gradePoint: 0, isPass: false },
      ],
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const ExamGradingRule = mongoose.model('ExamGradingRule', examGradingRuleSchema);
export default ExamGradingRule;
