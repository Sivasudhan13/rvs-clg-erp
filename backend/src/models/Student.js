import mongoose from 'mongoose';

const { Schema } = mongoose;

const studentSchema = new Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    rollNumber: { type: String, required: true, unique: true, trim: true },
    admissionDate: { type: Date },
    admissionNumber: { type: String, unique: true, trim: true },
    guardianName: { type: String, trim: true },
    guardianPhone: { type: String, trim: true },
    address: { type: String, trim: true },
    bloodGroup: { type: String, trim: true },
    status: {
      type: String,
      enum: ['active', 'inactive', 'graduated', 'dropped'],
      default: 'active',
    },
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);
export default Student;
