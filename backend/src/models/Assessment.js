import mongoose from 'mongoose';

const { Schema } = mongoose;

const assessmentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    faculty: { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    academicYear: { type: Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
    semester: { type: Number, required: true },
    type: {
      type: String,
      enum: ['internal', 'external', 'assignment', 'quiz'],
      default: 'internal',
    },
    maxMarks: { type: Number, required: true },
    date: { type: Date },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Assessment = mongoose.model('Assessment', assessmentSchema);
export default Assessment;
