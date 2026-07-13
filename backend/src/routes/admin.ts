import { Router, Response } from 'express';
import { isUsingMongoDB, loadMockDB, saveMockDB } from '../db';
import { InsuranceClaim } from '../models/Insurance';
import MentorModel from '../models/Mentor';
import NotificationModel from '../models/Notification';
import UserModel from '../models/User';
import { requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/admin/stats (Admin only)
router.get('/stats', requireAdmin, async (req: AuthRequest, res: Response) => {
  if (isUsingMongoDB) {
    try {
      const [users, claims, mentors, notifications] = await Promise.all([
        UserModel.countDocuments({}),
        InsuranceClaim.countDocuments({}),
        MentorModel.countDocuments({}),
        NotificationModel.countDocuments({ read: false })
      ]);
      const pendingClaims = await InsuranceClaim.countDocuments({ status: 'পেন্ডিং' });
      const approvedClaims = await InsuranceClaim.countDocuments({ status: 'অনুমোদিত' });
      return res.json({ stats: { users, claims, pendingClaims, approvedClaims, mentors, unreadNotifications: notifications } });
    } catch (error) {
      console.error('Error fetching admin stats from MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Fallback mock DB stats
  const db = loadMockDB();
  const pendingClaims = db.claims.filter(c => c.status === 'পেন্ডিং').length;
  const approvedClaims = db.claims.filter(c => c.status === 'অনুমোদিত').length;
  const unreadNotifications = (db.notifications || []).filter(n => !n.read).length;
  res.json({
    stats: {
      users: db.users.length,
      claims: db.claims.length,
      pendingClaims,
      approvedClaims,
      mentors: db.mentors.length,
      unreadNotifications
    }
  });
});

// GET /api/admin/claims (Admin only)
router.get('/claims', requireAdmin, async (req: AuthRequest, res: Response) => {
  if (isUsingMongoDB) {
    try {
      const claims = await InsuranceClaim.find().sort({ date: -1 });
      return res.json({ claims });
    } catch (error) {
      console.error('Error fetching admin claims from MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  const db = loadMockDB();
  res.json({ claims: db.claims });
});

// PATCH /api/admin/claims/:claimId (Admin only) — Approve or Reject
router.patch('/claims/:claimId', requireAdmin, async (req: AuthRequest, res: Response) => {
  const { claimId } = req.params;
  const { status } = req.body;

  if (!['অনুমোদিত', 'প্রত্যাখ্যাত'].includes(status)) {
    return res.status(400).json({ error: 'অবৈধ স্ট্যাটাস। "অনুমোদিত" বা "প্রত্যাখ্যাত" ব্যবহার করুন' });
  }

  if (isUsingMongoDB) {
    try {
      const claim = await InsuranceClaim.findOneAndUpdate({ id: claimId }, { status }, { new: true });
      if (!claim) return res.status(404).json({ error: 'দাবি পাওয়া যায়নি' });

      // Generate notification for the user
      const notifTitle = status === 'অনুমোদিত' ? '✅ বিমা দাবি অনুমোদিত' : '❌ বিমা দাবি প্রত্যাখ্যাত';
      const notifMsg = status === 'অনুমোদিত'
        ? `আপনার ${claim.amount} বিমা দাবিটি অনুমোদন করা হয়েছে।`
        : `দুঃখিত, আপনার ${claim.amount} বিমা দাবিটি প্রত্যাখ্যান করা হয়েছে।`;

      await NotificationModel.create({ userId: 'usr-default', title: notifTitle, message: notifMsg, type: 'claim', read: false });

      return res.json({ message: 'দাবির স্ট্যাটাস আপডেট হয়েছে', claim });
    } catch (error) {
      console.error('Error updating claim in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Mock DB update
  const db = loadMockDB();
  const idx = db.claims.findIndex(c => c.id === claimId);
  if (idx === -1) return res.status(404).json({ error: 'দাবি পাওয়া যায়নি' });

  (db.claims[idx] as any).status = status;

  // Generate mock notification
  const claim = db.claims[idx];
  const notifTitle = status === 'অনুমোদিত' ? '✅ বিমা দাবি অনুমোদিত' : '❌ বিমা দাবি প্রত্যাখ্যাত';
  const notifMsg = status === 'অনুমোদিত'
    ? `আপনার ${claim.amount} বিমা দাবিটি অনুমোদন করা হয়েছে।`
    : `দুঃখিত, আপনার ${claim.amount} বিমা দাবিটি প্রত্যাখ্যান করা হয়েছে।`;

  if (!db.notifications) db.notifications = [];
  db.notifications.unshift({
    id: `ntf-${Date.now()}`,
    userId: 'usr-default',
    title: notifTitle,
    message: notifMsg,
    type: 'claim',
    read: false,
    timestamp: new Date().toISOString()
  });

  saveMockDB(db);
  res.json({ message: 'দাবির স্ট্যাটাস আপডেট হয়েছে', claim: db.claims[idx] });
});

// GET /api/admin/mentors (Admin only)
router.get('/mentors', requireAdmin, async (req: AuthRequest, res: Response) => {
  if (isUsingMongoDB) {
    try {
      const mentors = await MentorModel.find().sort({ name: 1 });
      return res.json({ mentors });
    } catch (error) {
      console.error('Error fetching admin mentors from MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  const db = loadMockDB();
  res.json({ mentors: db.mentors });
});

// PATCH /api/admin/mentors/:mentorId/availability (Admin only)
router.patch('/mentors/:mentorId/availability', requireAdmin, async (req: AuthRequest, res: Response) => {
  const { mentorId } = req.params;
  const { available } = req.body;

  if (typeof available !== 'boolean') {
    return res.status(400).json({ error: '"available" অবশ্যই true বা false হতে হবে' });
  }

  if (isUsingMongoDB) {
    try {
      const mentor = await MentorModel.findByIdAndUpdate(mentorId, { available }, { new: true });
      if (!mentor) return res.status(404).json({ error: 'মেন্টর পাওয়া যায়নি' });
      return res.json({ message: 'মেন্টরের প্রাপ্যতা আপডেট হয়েছে', mentor });
    } catch (error) {
      console.error('Error updating mentor in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  const db = loadMockDB();
  const idx = db.mentors.findIndex(m => String(m.id) === mentorId);
  if (idx === -1) return res.status(404).json({ error: 'মেন্টর পাওয়া যায়নি' });
  db.mentors[idx].available = available;
  saveMockDB(db);
  res.json({ message: 'মেন্টরের প্রাপ্যতা আপডেট হয়েছে', mentor: db.mentors[idx] });
});

export default router;
