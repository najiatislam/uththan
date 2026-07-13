import mongoose, { Document, Schema } from 'mongoose';

export interface IMentor extends Document {
  name: string;
  subjects: string[];
  bio: string;
  available: boolean;
  userId?: mongoose.Types.ObjectId;
}

const MentorSchema = new Schema<IMentor>(
  {
    name:      { type: String, required: true },
    subjects:  [{ type: String }],
    bio:       { type: String, default: '' },
    available: { type: Boolean, default: true },
    userId:    { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model<IMentor>('Mentor', MentorSchema);
