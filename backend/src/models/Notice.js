import mongoose from 'mongoose';

const { Schema } = mongoose;

const noticeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['General', 'Academic', 'Examination', 'Placement', 'Event', 'Circular'],
      default: 'General',
    },
    targetRoles: [
      {
        type: String,
        default: 'all',
      },
    ],
    department: { type: Schema.Types.ObjectId, ref: 'Department' },
    attachmentUrl: { type: String, trim: true },
    publishDate: { type: Date, default: Date.now },
    expiryDate: { type: Date },
    isArchived: { type: Boolean, default: false },
    publishedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const Notice = mongoose.model('Notice', noticeSchema);
export default Notice;
