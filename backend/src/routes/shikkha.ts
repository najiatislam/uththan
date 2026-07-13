import { Router, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { isUsingMongoDB, loadMockDB, saveMockDB } from '../db';
import CourseModel from '../models/Course';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/shikkha/courses (Public)
router.get('/courses', async (req, res) => {
  if (isUsingMongoDB) {
    try {
      const courses = await CourseModel.find().sort({ id: 1 });
      return res.json({ courses });
    } catch (error) {
      console.error('Error fetching courses from MongoDB:', error);
    }
  }
  const db = loadMockDB();
  res.json({ courses: db.courses });
});

// GET /api/shikkha/courses/:id (Public)
router.get('/courses/:id', async (req, res) => {
  const courseId = parseInt(req.params.id, 10);
  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'অবৈধ কোর্স আইডি' });
  }

  if (isUsingMongoDB) {
    try {
      const course = await CourseModel.findOne({ id: courseId });
      if (course) return res.json({ course });
      return res.status(404).json({ error: 'কোর্সটি পাওয়া যায়নি' });
    } catch (error) {
      console.error('Error fetching course from MongoDB:', error);
    }
  }
  
  const db = loadMockDB();
  const course = db.courses.find(c => c.id === courseId);
  if (course) return res.json({ course });
  res.status(404).json({ error: 'কোর্সটি পাওয়া যায়নি' });
});

// POST /api/shikkha/courses/:id/enroll (Protected)
router.post('/courses/:id/enroll', requireAuth, async (req: AuthRequest, res: Response) => {
  const courseId = parseInt(req.params.id, 10);
  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'অবৈধ কোর্স আইডি' });
  }

  if (isUsingMongoDB) {
    try {
      const course = await CourseModel.findOneAndUpdate(
        { id: courseId },
        { enrolled: true },
        { new: true }
      );
      if (course) return res.json({ message: 'সফলভাবে কোর্সে যুক্ত হয়েছেন', course });
      return res.status(404).json({ error: 'কোর্সটি পাওয়া যায়নি' });
    } catch (error) {
      console.error('Error enrolling in MongoDB:', error);
    }
  }

  const db = loadMockDB();
  const index = db.courses.findIndex(c => c.id === courseId);
  if (index !== -1) {
    db.courses[index].enrolled = true;
    saveMockDB(db);
    return res.json({ message: 'সফলভাবে কোর্সে যুক্ত হয়েছেন', course: db.courses[index] });
  }
  res.status(404).json({ error: 'কোর্সটি পাওয়া যায়নি' });
});

// POST /api/shikkha/courses/:id/progress (Protected)
router.post(
  '/courses/:id/progress',
  requireAuth,
  [
    body('completedChapters')
      .isInt({ min: 0 })
      .withMessage('সম্পন্ন অধ্যায়ের সংখ্যা অবশ্যই একটি ধনাত্মক পূর্ণসংখ্যা হতে হবে')
  ],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const courseId = parseInt(req.params.id, 10);
    const completedChapters = parseInt(req.body.completedChapters, 10);
    if (isNaN(courseId)) {
      return res.status(400).json({ error: 'অবৈধ কোর্স আইডি' });
    }

    if (isUsingMongoDB) {
      try {
        const course = await CourseModel.findOne({ id: courseId });
        if (course) {
          if (completedChapters > course.totalChapters) {
            return res.status(400).json({ error: 'সম্পন্ন অধ্যায়ের সংখ্যা মোট অধ্যায়ের চেয়ে বেশি হতে পারে না' });
          }
          course.completedChapters = completedChapters;
          if (completedChapters > 0) course.enrolled = true;
          await course.save();
          return res.json({ message: 'অগ্রগতি সফলভাবে আপডেট হয়েছে', course });
        }
        return res.status(404).json({ error: 'কোর্সটি পাওয়া যায়নি' });
      } catch (error) {
        console.error('Error updating progress in MongoDB:', error);
      }
    }

    const db = loadMockDB();
    const index = db.courses.findIndex(c => c.id === courseId);
    if (index !== -1) {
      const course = db.courses[index];
      if (completedChapters > course.totalChapters) {
        return res.status(400).json({ error: 'সম্পন্ন অধ্যায়ের সংখ্যা মোট অধ্যায়ের চেয়ে বেশি হতে পারে না' });
      }
      course.completedChapters = completedChapters;
      if (completedChapters > 0) course.enrolled = true;
      saveMockDB(db);
      return res.json({ message: 'অগ্রগতি সফলভাবে আপডেট হয়েছে', course: db.courses[index] });
    }
    res.status(404).json({ error: 'কোর্সটি পাওয়া যায়নি' });
  }
);

// GET /api/shikkha/courses/:courseId/chapters/:chapterIndex
router.get('/courses/:courseId/chapters/:chapterIndex', async (req, res) => {
  const { courseId, chapterIndex } = req.params;
  const idx = parseInt(chapterIndex, 10);

  if (isUsingMongoDB) {
    try {
      const course = await CourseModel.findById(courseId);
      if (!course) return res.status(404).json({ error: 'কোর্স পাওয়া যায়নি' });
      if (isNaN(idx) || idx < 0 || idx >= course.chapters.length) {
        return res.status(404).json({ error: 'অধ্যায় পাওয়া যায়নি' });
      }
      return res.json({ chapter: course.chapters[idx] });
    } catch (error) {
      console.error('Error fetching chapter in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Fallback to local DB
  const db = loadMockDB();
  const numericCourseId = parseInt(courseId, 10);
  const course = db.courses.find(c => c.id === numericCourseId);
  if (!course) return res.status(404).json({ error: 'কোর্স পাওয়া যায়নি' });
  if (isNaN(idx) || idx < 0 || idx >= course.chapters.length) {
    return res.status(404).json({ error: 'অধ্যায় পাওয়া যায়নি' });
  }
  res.json({ chapter: course.chapters[idx] });
});

// PATCH /api/shikkha/courses/:courseId/chapters/:chapterIndex/complete
router.patch('/courses/:courseId/chapters/:chapterIndex/complete', async (req, res) => {
  const { courseId, chapterIndex } = req.params;
  const idx = parseInt(chapterIndex, 10);

  if (isUsingMongoDB) {
    try {
      const course = await CourseModel.findById(courseId);
      if (!course) return res.status(404).json({ error: 'কোর্স পাওয়া যায়নি' });
      if (isNaN(idx) || idx < 0 || idx >= course.chapters.length) {
        return res.status(404).json({ error: 'অধ্যায় পাওয়া যায়নি' });
      }
      course.chapters[idx].completed = true;
      course.completedChapters = course.chapters.filter((c) => c.completed).length;
      await course.save();
      return res.json({ completedChapters: course.completedChapters });
    } catch (error) {
      console.error('Error marking chapter complete in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Fallback to local DB
  const db = loadMockDB();
  const numericCourseId = parseInt(courseId, 10);
  const courseIndex = db.courses.findIndex(c => c.id === numericCourseId);
  if (courseIndex === -1) return res.status(404).json({ error: 'কোর্স পাওয়া যায়নি' });
  
  const course = db.courses[courseIndex];
  if (isNaN(idx) || idx < 0 || idx >= course.chapters.length) {
    return res.status(404).json({ error: 'অধ্যায় পাওয়া যায়নি' });
  }

  course.chapters[idx].completed = true;
  course.completedChapters = course.chapters.filter((c) => c.completed).length;
  saveMockDB(db);
  res.json({ completedChapters: course.completedChapters });
});

export default router;
