import mongoose from 'mongoose';

const { Schema } = mongoose;

const regulationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department' },
    description: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Regulation = mongoose.model('Regulation', regulationSchema);
export default Regulation;
