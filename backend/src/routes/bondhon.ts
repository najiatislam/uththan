import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { isUsingMongoDB, loadMockDB, saveMockDB } from '../db';
import MentorModel from '../models/Mentor';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/bondhon/mentors (Public)
router.get('/mentors', async (req: Request, res: Response) => {
  const { subject } = req.query;

  if (isUsingMongoDB) {
    try {
      const filter: any = { available: true };
      if (subject) {
        filter.subjects = { $in: [String(subject)] };
      }
      const mentors = await MentorModel.find(filter).sort({ createdAt: -1 });
      // Map to frontend expectation (_id, name, subjects, bio, available)
      const mapped = mentors.map(m => ({
        _id: m._id.toString(),
        id: m.id || 1, // support mock key
        name: m.name,
        subjects: m.subjects,
        bio: m.bio,
        available: m.available
      }));
      return res.json({ mentors: mapped });
    } catch (error) {
      console.error('Error fetching mentors in MongoDB:', error);
    }
  }

  // Fallback to local DB
  const db = loadMockDB();
  let filtered = [...db.mentors];

  if (subject) {
    const subStr = String(subject).toLowerCase();
    filtered = filtered.filter(m => m.expertise.toLowerCase().includes(subStr));
  }

  const mapped = filtered.map(m => ({
    _id: `men-${m.id}`,
    id: m.id,
    name: m.name,
    subjects: [m.expertise, m.role],
    bio: m.bio,
    available: m.available,
    avatar: m.avatar,
    organization: m.organization
  }));

  res.json({ mentors: mapped });
});

// GET /api/bondhon/my-mentor (Protected)
router.get('/my-mentor', requireAuth, async (req: AuthRequest, res: Response) => {
  const db = loadMockDB();
  if (db.myMentorId === null) {
    return res.json({ mentor: null });
  }

  const mentor = db.mentors.find(m => m.id === db.myMentorId);
  if (mentor) {
    return res.json({
      mentor: {
        _id: `men-${mentor.id}`,
        id: mentor.id,
        name: mentor.name,
        role: mentor.role,
        organization: mentor.organization,
        expertise: mentor.expertise,
        avatar: mentor.avatar,
        bio: mentor.bio,
        available: mentor.available
      }
    });
  }
  res.json({ mentor: null });
});

// POST /api/bondhon/match (Protected)
router.post('/match', requireAuth, async (req: AuthRequest, res: Response) => {
  const db = loadMockDB();
  const available = db.mentors.filter(m => m.available);
  if (available.length === 0) {
    return res.status(404).json({ error: 'কোনো মেন্টর এই মুহূর্তে উপলব্ধ নেই' });
  }

  const selected = available[0];
  db.myMentorId = selected.id;

  db.chats = [
    {
      id: `msg-${Date.now()}-init`,
      sender: 'mentor',
      text: `হ্যালো! আমি ${selected.name}। উথথানের মাধ্যমে তোমার সাথে যুক্ত হতে পেরে খুব ভালো লাগছে। পড়াশোনা বা ক্যারিয়ার নিয়ে যেকোনো প্রশ্ন থাকলে নিচে আমাকে লিখে পাঠাও।`,
      timestamp: new Date().toISOString()
    }
  ];

  saveMockDB(db);
  res.json({ message: 'ম্যাচ সফল হয়েছে', mentor: selected });
});

// POST /api/bondhon/apply (Protected)
router.post(
  '/apply',
  requireAuth,
  [
    body('mentorId').notEmpty().withMessage('মেন্টর আইডি প্রয়োজন'),
    body('message').trim().notEmpty().withMessage('আবেদন বার্তা প্রয়োজন')
  ],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { mentorId, message } = req.body;
    const db = loadMockDB();

    // Find mentor by ID (either string men-X or numeric X)
    let numericId = 1;
    if (String(mentorId).startsWith('men-')) {
      numericId = parseInt(String(mentorId).slice(4), 10) || 1;
    } else {
      numericId = parseInt(mentorId, 10) || 1;
    }

    const mentor = db.mentors.find(m => m.id === numericId);
    if (!mentor) {
      return res.status(404).json({ error: 'মেন্টর পাওয়া যায়নি' });
    }

    // Set as active matched mentor and seed the chat
    db.myMentorId = mentor.id;
    db.chats = [
      {
        id: `msg-${Date.now()}-init`,
        sender: 'mentor',
        text: `আসসালামু আলাইকুম। আমি তোমার আবেদনপত্রটি পেয়েছি এবং পড়েছি: "${message}". আমার সাথে যুক্ত হবার জন্য ধন্যবাদ। তোমার পড়ালেখার কী খবর?`,
        timestamp: new Date().toISOString()
      }
    ];

    saveMockDB(db);
    res.json({ message: 'আবেদন পাঠানো হয়েছে। মেন্টর শীঘ্রই যোগাযোগ করবেন।', mentor });
  }
);

// POST /api/bondhon/unmatch (Protected)
router.post('/unmatch', requireAuth, async (req: AuthRequest, res: Response) => {
  const db = loadMockDB();
  db.myMentorId = null;
  db.chats = [];
  saveMockDB(db);
  res.json({ message: 'মেন্টর সংযোগ বিচ্ছিন্ন করা হয়েছে' });
});

// GET /api/bondhon/chats (Protected)
router.get('/chats', requireAuth, async (req: AuthRequest, res: Response) => {
  const db = loadMockDB();
  res.json({ chats: db.chats });
});

// POST /api/bondhon/chats (Protected)
router.post(
  '/chats',
  requireAuth,
  [body('text').trim().notEmpty().withMessage('বার্তা খালি হতে পারে না')],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { text } = req.body;
    const db = loadMockDB();
    const activeMentor = db.mentors.find(m => m.id === db.myMentorId) || db.mentors[0];

    const userMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user' as const,
      text: text.trim(),
      timestamp: new Date().toISOString()
    };

    db.chats.push(userMessage);

    // Context reply generators
    let replyText = 'তোমার বার্তার জন্য ধন্যবাদ। আমি খুব শীঘ্রই তোমার সাথে বিস্তারিত কথা বলব। নিজের লক্ষ্যে অবিচল থাকো!';
    const lowerText = text.toLowerCase();

    if (lowerText.includes('হ্যালো') || lowerText.includes('হাই') || lowerText.includes('hello') || lowerText.includes('hi')) {
      replyText = `হ্যালো! কেমন আছো? পড়াশোনার খবর বলো।`;
    } else if (lowerText.includes('পদার্থ') || lowerText.includes('physics') || lowerText.includes('বিজ্ঞান')) {
      replyText = `পদার্থবিজ্ঞান শেখা অত্যন্ত চমৎকার। তোমার কোন চ্যাপ্টারে সমস্যা হচ্ছে? গতি নাকি বল?`;
    } else if (lowerText.includes('অংক') || lowerText.includes('গণিত') || lowerText.includes('math')) {
      replyText = `গণিত অনুশীলনের বিষয়। জ্যামিতি নাকি ত্রিকোণমিতি বুঝতে সমস্যা হচ্ছে? আমাকে সূত্রগুলো জিজ্ঞেস করো।`;
    } else if (lowerText.includes('পরীক্ষা') || lowerText.includes('exam') || lowerText.includes('ssc') || lowerText.includes('hsc')) {
      replyText = `সামনে পরীক্ষার জন্য রুটিন মেনে রিভিশন দাও। রাত জেগে অতিরিক্ত পড়ার দরকার নেই, সুস্থ থাকাটা জরুরি।`;
    } else if (lowerText.includes('ধন্যবাদ') || lowerText.includes('thanks')) {
      replyText = `স্বাগতম! যেকোনো বিষয়ে নির্দ্বিধায় আমাকে জিজ্ঞেস করবে।`;
    } else if (lowerText.includes('চাকরি') || lowerText.includes('ক্যারিয়ার') || lowerText.includes('career')) {
      replyText = `ভবিষ্যতে চাকরির জন্য এখন থেকেই কারিগরি প্রশিক্ষণ বা আইটি কোর্স শিখে রাখো। কম্পিউটার দক্ষতা খুবই উপকারী।`;
    }

    const mentorMessage = {
      id: `msg-${Date.now() + 100}-mentor`,
      sender: 'mentor' as const,
      text: replyText,
      timestamp: new Date(Date.now() + 100).toISOString()
    };

    db.chats.push(mentorMessage);
    saveMockDB(db);

    res.json({
      message: 'বার্তা পাঠানো হয়েছে',
      userMessage,
      mentorMessage,
      chats: db.chats
    });
  }
);

import MessageModel from '../models/Message';

// GET /api/bondhon/messages/:roomId (Protected)
router.get('/messages/:roomId', requireAuth, async (req: AuthRequest, res: Response) => {
  const { roomId } = req.params;

  if (isUsingMongoDB) {
    try {
      const messages = await MessageModel.find({ roomId }).sort({ timestamp: 1 });
      return res.json({ messages });
    } catch (error) {
      console.error('Error fetching messages in MongoDB:', error);
      return res.status(500).json({ error: 'সার্ভার ত্রুটি' });
    }
  }

  // Fallback to mock DB
  const db = loadMockDB();
  const messages = db.messages
    ? db.messages.filter(m => m.roomId === roomId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    : [];
  res.json({ messages });
});

// POST /api/bondhon/messages/:roomId (Protected)
router.post(
  '/messages/:roomId',
  requireAuth,
  [body('content').trim().notEmpty().withMessage('বার্তা খালি হতে পারে না')],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { roomId } = req.params;
    const { content } = req.body;
    const senderId = req.userId || 'usr-default';
    const senderName = req.userName || 'শিক্ষার্থী';

    // Identify mentor name
    const parts = roomId.split('_');
    const mentorId = parts[1] || '1';

    let mentorName = 'মেন্টর';
    const dbMentorId = mentorId;

    if (isUsingMongoDB) {
      try {
        let mentor;
        try {
          mentor = await MentorModel.findById(mentorId);
        } catch {
          mentor = await MentorModel.findOne({ id: parseInt(mentorId, 10) });
        }
        if (mentor) {
          mentorName = mentor.name;
        }
      } catch (error) {
        console.error('Error fetching mentor in message route:', error);
      }
    } else {
      const db = loadMockDB();
      const mentor = db.mentors.find(m => String(m.id) === mentorId);
      if (mentor) {
        mentorName = mentor.name;
      }
    }

    // Context reply generators
    let replyText = 'তোমার বার্তার জন্য ধন্যবাদ। আমি খুব শীঘ্রই তোমার সাথে বিস্তারিত কথা বলব। নিজের লক্ষ্যে অবিচল থাকো!';
    const lowerText = content.toLowerCase();

    if (lowerText.includes('হ্যালো') || lowerText.includes('হাই') || lowerText.includes('hello') || lowerText.includes('hi')) {
      replyText = `হ্যালো! কেমন আছো? পড়াশোনার খবর বলো।`;
    } else if (lowerText.includes('পদার্থ') || lowerText.includes('physics') || lowerText.includes('বিজ্ঞান')) {
      replyText = `পদার্থবিজ্ঞান শেখা অত্যন্ত চমৎকার। তোমার কোন চ্যাপ্টারে সমস্যা হচ্ছে? গতি নাকি বল?`;
    } else if (lowerText.includes('অংক') || lowerText.includes('গণিত') || lowerText.includes('math')) {
      replyText = `গণিত অনুশীলনের বিষয়। জ্যামিতি নাকি ত্রিকোণমিতি বুঝতে সমস্যা হচ্ছে? আমাকে সূত্রগুলো জিজ্ঞেস করো।`;
    } else if (lowerText.includes('পরীক্ষা') || lowerText.includes('exam') || lowerText.includes('ssc') || lowerText.includes('hsc')) {
      replyText = `সামনে পরীক্ষার জন্য রুটিন মেনে রিভিশন দাও। রাত জেগে অতিরিক্ত পড়ার দরকার নেই, সুস্থ থাকাটা জরুরি।`;
    } else if (lowerText.includes('ধন্যবাদ') || lowerText.includes('thanks')) {
      replyText = `স্বাগতম! যেকোনো বিষয়ে নির্দ্বিধায় আমাকে জিজ্ঞেস করবে।`;
    } else if (lowerText.includes('চাকরি') || lowerText.includes('ক্যারিয়ার') || lowerText.includes('career')) {
      replyText = `ভবিষ্যতে চাকরির জন্য এখন থেকেই কারিগরি প্রশিক্ষণ বা আইটি কোর্স শিখে রাখো। কম্পিউটার দক্ষতা খুবই উপকারী।`;
    }

    const userMsgData = {
      senderId,
      senderName,
      roomId,
      content: content.trim(),
      timestamp: new Date()
    };

    const mentorMsgData = {
      senderId: dbMentorId,
      senderName: mentorName,
      roomId,
      content: replyText,
      timestamp: new Date(Date.now() + 500)
    };

    if (isUsingMongoDB) {
      try {
        const userMsg = new MessageModel(userMsgData);
        await userMsg.save();

        const mentorMsg = new MessageModel(mentorMsgData);
        await mentorMsg.save();

        return res.json({ userMessage: userMsg, mentorMessage: mentorMsg });
      } catch (error) {
        console.error('Error saving messages in MongoDB:', error);
        return res.status(500).json({ error: 'বার্তা সংরক্ষণ করতে ব্যর্থ হয়েছে' });
      }
    }

    // Mock DB save
    const db = loadMockDB();
    if (!db.messages) db.messages = [];
    
    const mockUserMsg = {
      ...userMsgData,
      timestamp: userMsgData.timestamp.toISOString()
    };
    const mockMentorMsg = {
      ...mentorMsgData,
      timestamp: mentorMsgData.timestamp.toISOString()
    };

    db.messages.push(mockUserMsg);
    db.messages.push(mockMentorMsg);
    saveMockDB(db);

    res.json({ userMessage: mockUserMsg, mentorMessage: mockMentorMsg });
  }
);

export default router;
