import mongoose from 'mongoose';

const { Schema } = mongoose;

const facultySchema = new Schema(
  {
    facultyId: { type: String, required: true, unique: true, trim: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    specialization: { type: String, trim: true },
    qualifications: [{ type: String, trim: true }],
    publications: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    isClassAdvisor: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Faculty = mongoose.model('Faculty', facultySchema);
export default Faculty;
