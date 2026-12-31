import mongoose from 'mongoose';

const { Schema } = mongoose;

const trainingAttendanceSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    status: { type: String, enum: ['present', 'absent'], default: 'present' },
  },
  { _id: false }
);

const trainingSessionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Aptitude', 'Coding & DSA', 'Soft Skills', 'Mock Interview', 'Placement Games', 'Company Specific'],
      default: 'Aptitude',
    },
    trainerName: { type: String, required: true, trim: true },
    sessionDate: { type: Date, required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    topic: { type: String, trim: true },
    conductedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    attendance: [trainingAttendanceSchema],
  },
  { timestamps: true }
);

const TrainingSession = mongoose.model('TrainingSession', trainingSessionSchema);
export default TrainingSession;
