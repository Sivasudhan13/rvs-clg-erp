import mongoose from 'mongoose';

const { Schema } = mongoose;

const questionBankSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    examType: {
      type: String,
      enum: ['IAT-1', 'IAT-2', 'Model', 'ESE'],
      required: true,
      default: 'IAT-1',
    },
    unit: { type: String, trim: true, default: 'Unit 1' },
    part: {
      type: String,
      enum: ['Part A (2 Marks)', 'Part B (13 Marks)', 'Part C (15 Marks)'],
      default: 'Part A (2 Marks)',
    },
    marks: { type: Number, default: 2, min: 1 },
    bloomLevel: {
      type: String,
      enum: ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'],
      default: 'K2',
    },
    courseOutcome: { type: String, trim: true, default: 'CO1' },
    questionText: { type: String, required: true, trim: true },
    answerKey: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isPublishedToStudents: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const QuestionBank = mongoose.model('QuestionBank', questionBankSchema);
export default QuestionBank;
