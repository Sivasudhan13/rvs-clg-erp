import mongoose from 'mongoose';

const { Schema } = mongoose;

const attendanceRecordSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'excused'],
      default: 'absent',
    },
  },
  { _id: false }
);

const attendanceSchema = new Schema(
  {
    date: { type: Date, required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    faculty: { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    period: { type: Number, required: true },
    academicYear: { type: Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
    records: [attendanceRecordSchema],
    isFinalized: { type: Boolean, default: false },
  },
  { timestamps: true }
);

attendanceSchema.index({ date: 1, batch: 1, course: 1, period: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
