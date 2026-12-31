import mongoose from 'mongoose';

const { Schema } = mongoose;

const academicDeadlineSchema = new Schema(
  {
    module: {
      type: String,
      enum: ['attendance', 'internal_marks', 'lesson_plan', 'course_file'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    lockDate: { type: Date, required: true },
    isLocked: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const AcademicDeadline = mongoose.model('AcademicDeadline', academicDeadlineSchema);
export default AcademicDeadline;
