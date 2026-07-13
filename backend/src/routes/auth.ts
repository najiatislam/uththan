import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import { isUsingMongoDB, loadMockDB, saveMockDB } from '../db';
import UserModel from '../models/User';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'local_dev_secret';

// Helper to sign JWT
const signToken = (id: string, role: string, name: string) => {
  return jwt.sign({ id, role, name }, JWT_SECRET, { expiresIn: '7d' });
};

// Validation rules
const registerValidators = [
  body('name').trim().notEmpty().withMessage('নাম প্রয়োজন'),
  body('phone').trim().isMobilePhone('bn-BD').withMessage('বৈধ বাংলাদেশী মোবাইল নম্বর দিন (উদাঃ 017xxxxxxxx)'),
  body('password').isLength({ min: 6 }).withMessage('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে')
];

const loginValidators = [
  body('phone').trim().notEmpty().withMessage('মোবাইল নম্বর প্রয়োজন'),
  body('password').notEmpty().withMessage('পাসওয়ার্ড প্রয়োজন')
];

// POST /api/auth/register
router.post('/register', registerValidators, async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  const { name, phone, password } = req.body;
  const normalizedPhone = phone.trim();

  if (isUsingMongoDB) {
    try {
      const existing = await UserModel.findOne({ phone: normalizedPhone });
      if (existing) {
        return res.status(400).json({ error: 'এই মোবাইল নম্বরটি দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা হয়েছে' });
      }
      const user = await UserModel.create({
        name,
        phone: normalizedPhone,
        passwordHash: password, // hashed by User pre-save hook
        role: 'student'
      });
      const token = signToken(user._id.toString(), user.role, user.name);
      return res.status(201).json({
        token,
        user: { id: user._id, name: user.name, phone: user.phone, role: user.role }
      });
    } catch (error) {
      console.error('Error during registration in MongoDB:', error);
      return res.status(500).json({ error: 'নিবন্ধন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।' });
    }
  }

  // Mock DB fallback
  const db = loadMockDB();
  const existing = db.users.find(u => u.phone === normalizedPhone);
  if (existing) {
    return res.status(400).json({ error: 'এই মোবাইল নম্বরটি দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা হয়েছে' });
  }

  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = `usr-${Date.now()}`;
    const newUser = {
      id: userId,
      name,
      phone: normalizedPhone,
      passwordHash,
      role: 'student' as const
    };

    db.users.push(newUser);
    saveMockDB(db);

    const token = signToken(userId, 'student', name);
    return res.status(201).json({
      token,
      user: { id: userId, name, phone: normalizedPhone, role: 'student' }
    });
  } catch (error) {
    console.error('Error hashing password in Mock DB register:', error);
    return res.status(500).json({ error: 'নিবন্ধন করতে সমস্যা হয়েছে।' });
  }
});

// POST /api/auth/login
router.post('/login', loginValidators, async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }

  const { phone, password } = req.body;
  const normalizedPhone = phone.trim();

  if (isUsingMongoDB) {
    try {
      const user = await UserModel.findOne({ phone: normalizedPhone });
      if (!user) {
        return res.status(401).json({ error: 'মোবাইল নম্বর বা পাসওয়ার্ড ভুল' });
      }
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ error: 'মোবাইল নম্বর বা পাসওয়ার্ড ভুল' });
      }
      const token = signToken(user._id.toString(), user.role, user.name);
      return res.json({
        token,
        user: { id: user._id, name: user.name, phone: user.phone, role: user.role }
      });
    } catch (error) {
      console.error('Error during login in MongoDB:', error);
      return res.status(500).json({ error: 'লগইন করতে সমস্যা হয়েছে।' });
    }
  }

  // Mock DB fallback
  const db = loadMockDB();
  const user = db.users.find(u => u.phone === normalizedPhone);
  if (!user) {
    return res.status(401).json({ error: 'মোবাইল নম্বর বা পাসওয়ার্ড ভুল' });
  }

  try {
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'মোবাইল নম্বর বা পাসওয়ার্ড ভুল' });
    }
    const token = signToken(user.id, user.role, user.name);
    return res.json({
      token,
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role }
    });
  } catch (error) {
    console.error('Error comparing password in Mock DB login:', error);
    return res.status(500).json({ error: 'লগইন করতে সমস্যা হয়েছে।' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  
  if (!userId) {
    return res.status(401).json({ error: 'অনুমতি নেই' });
  }

  if (isUsingMongoDB) {
    try {
      const user = await UserModel.findById(userId).select('-passwordHash');
      if (user) {
        return res.json({ user: { id: user._id, name: user.name, phone: user.phone, role: user.role } });
      }
      return res.status(404).json({ error: 'ব্যবহারকারী পাওয়া যায়নি' });
    } catch (error) {
      console.error('Error fetching profile in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Mock DB fallback
  const db = loadMockDB();
  const user = db.users.find(u => u.id === userId);
  if (user) {
    return res.json({ user: { id: user.id, name: user.name, phone: user.phone, role: user.role } });
  }
  res.status(404).json({ error: 'ব্যবহারকারী পাওয়া যায়নি' });
});

export default router;
