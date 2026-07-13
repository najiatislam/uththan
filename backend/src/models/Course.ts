import mongoose, { Schema, Document } from 'mongoose';

export interface IChapter {
  title: string;
  content: string;
  videoUrl: string;
  completed: boolean;
}

export interface ICourse extends Document {
  id: number;
  title: string;
  subject: string;
  totalChapters: number;
  completedChapters: number;
  level: string;
  free: boolean;
  enrolled: boolean;
  chapters: IChapter[];
}

const CourseSchema: Schema = new Schema({
  id: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  subject: { type: String, required: true },
  totalChapters: { type: Number, required: true },
  completedChapters: { type: Number, default: 0 },
  level: { type: String, enum: ['SSC', 'HSC'], required: true },
  free: { type: Boolean, default: true },
  enrolled: { type: Boolean, default: false },
  chapters: [
    {
      title:     { type: String, required: true },
      content:   { type: String, default: '' },
      videoUrl:  { type: String, default: '' },
      completed: { type: Boolean, default: false }
    }
  ]
}, { timestamps: true });

export default mongoose.model<ICourse>('Course', CourseSchema);
