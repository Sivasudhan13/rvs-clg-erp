import mongoose from 'mongoose';

const { Schema } = mongoose;

const classroomSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    building: { type: String, trim: true },
    floor: { type: String, trim: true },
    capacity: { type: Number, default: 60 },
    type: {
      type: String,
      enum: ['classroom', 'lab', 'seminar_hall'],
      default: 'classroom',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Classroom = mongoose.model('Classroom', classroomSchema);
export default Classroom;
