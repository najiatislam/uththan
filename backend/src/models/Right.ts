import mongoose, { Document, Schema } from 'mongoose';

export interface IRight extends Document {
  title: string;
  category: 'কোটা' | 'ভাতা' | 'বৃত্তি' | 'স্বাস্থ্যসেবা' | 'অন্যান্য';
  summary: string;
  details: string;
  source: string;
}

const RightSchema = new Schema<IRight>(
  {
    title:    { type: String, required: true },
    category: { type: String, enum: ['কোটা', 'ভাতা', 'বৃত্তি', 'স্বাস্থ্যসেবা', 'অন্যান্য'], required: true },
    summary:  { type: String, required: true },
    details:  { type: String, required: true },
    source:   { type: String, default: 'সরকারি গেজেট' },
  },
  { timestamps: true }
);

// Enable text indexing for query search matches
RightSchema.index({ title: 'text', details: 'text' });

export default mongoose.model<IRight>('Right', RightSchema);
