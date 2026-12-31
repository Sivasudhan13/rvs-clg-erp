import mongoose from 'mongoose';

const { Schema } = mongoose;

const parentSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    students: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
    relation: {
      type: String,
      enum: ['Father', 'Mother', 'Guardian'],
      default: 'Father',
    },
    occupation: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
  },
  { timestamps: true }
);

const Parent = mongoose.model('Parent', parentSchema);
export default Parent;
