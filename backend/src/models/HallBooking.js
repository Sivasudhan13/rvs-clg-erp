import mongoose from 'mongoose';

const { Schema } = mongoose;

const hallBookingSchema = new Schema(
  {
    hall: { type: Schema.Types.ObjectId, ref: 'Classroom', required: true },
    title: { type: String, required: true, trim: true },
    purpose: {
      type: String,
      enum: ['Examination', 'Seminar / Workshop', 'College Event', 'Placement Drive', 'Department Meeting'],
      default: 'Seminar / Workshop',
    },
    date: { type: Date, required: true },
    startTime: { type: String, required: true, trim: true }, // e.g. "09:30"
    endTime: { type: String, required: true, trim: true },   // e.g. "12:30"
    department: { type: Schema.Types.ObjectId, ref: 'Department' },
    bookedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

const HallBooking = mongoose.model('HallBooking', hallBookingSchema);
export default HallBooking;
