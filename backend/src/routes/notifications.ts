import { Router, Response } from 'express';
import { isUsingMongoDB, loadMockDB, saveMockDB } from '../db';
import NotificationModel from '../models/Notification';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/notifications (Protected)
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId || 'usr-default';

  if (isUsingMongoDB) {
    try {
      const list = await NotificationModel.find({ userId }).sort({ timestamp: -1 });
      return res.json({ notifications: list });
    } catch (error) {
      console.error('Error fetching notifications in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Fallback to mock DB
  const db = loadMockDB();
  const list = db.notifications
    ? db.notifications
        .filter(n => n.userId === userId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    : [];

  res.json({ notifications: list });
});

// PATCH /api/notifications/read-all (Protected)
router.patch('/read-all', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId || 'usr-default';

  if (isUsingMongoDB) {
    try {
      await NotificationModel.updateMany({ userId, read: false }, { read: true });
      return res.json({ message: 'সব নোটিফিকেশন পড়া হয়েছে' });
    } catch (error) {
      console.error('Error marking notifications read in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Fallback to mock DB
  const db = loadMockDB();
  if (db.notifications) {
    db.notifications.forEach(n => {
      if (n.userId === userId) {
        n.read = true;
      }
    });
    saveMockDB(db);
  }

  res.json({ message: 'সব নোটিফিকেশন পড়া হয়েছে' });
});

export default router;
