import mongoose from 'mongoose';

const { Schema } = mongoose;

const publicationSchema = new Schema(
  {
    faculty: { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    title: { type: String, required: true, trim: true },
    publicationType: {
      type: String,
      enum: ['article', 'book', 'conference', 'patent'],
      default: 'article',
    },
    publicationDate: { type: Date },
    publisher: { type: String, trim: true },
    journalName: { type: String, trim: true },
    doi: { type: String, trim: true },
  },
  { timestamps: true }
);

const Publication = mongoose.model('Publication', publicationSchema);
export default Publication;
