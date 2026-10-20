import mongoose from 'mongoose';

const { Schema } = mongoose;

const programSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    degree: { type: String, trim: true },
    duration: { type: Number, default: 4 }, // in years
    regulation: { type: Schema.Types.ObjectId, ref: 'Regulation' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Program = mongoose.model('Program', programSchema);
export default Program;
