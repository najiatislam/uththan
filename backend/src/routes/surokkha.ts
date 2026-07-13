import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import { isUsingMongoDB, loadMockDB, saveMockDB } from '../db';
import { InsurancePlan, InsuranceClaim } from '../models/Insurance';
import { requireAuth, AuthRequest } from '../middleware/auth';
import NotificationModel from '../models/Notification';

const router = Router();
const upload = multer({ dest: 'uploads/', limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// GET /api/surokkha/plans (Public)
router.get('/plans', async (req: Request, res: Response) => {
  if (isUsingMongoDB) {
    try {
      const plans = await InsurancePlan.find({ active: true }).sort({ id: 1 });
      if (plans.length > 0) {
        // Map fields for client compatibility
        const mappedPlans = plans.map(p => ({
          _id: p._id.toString(),
          id: p.id,
          name: p.name,
          premium: p.premium,
          coverage: p.coverage,
          features: p.features
        }));
        return res.json({ plans: mappedPlans });
      }
    } catch (error) {
      console.error('Error fetching plans in MongoDB:', error);
    }
  }

  // Fallback to local DB
  const db = loadMockDB();
  const mappedPlans = db.insurancePlans.map(p => ({
    _id: `plan-${p.id}`,
    id: p.id,
    name: p.name,
    premium: p.id === 1 ? 50 : 120, // number compatibility for production
    coverage: p.coverage,
    features: p.features
  }));
  res.json({ plans: mappedPlans });
});

// GET /api/surokkha/active-plan (Protected)
router.get('/active-plan', requireAuth, async (req: AuthRequest, res: Response) => {
  const db = loadMockDB();
  res.json({ activePlan: db.activePlan });
});

// GET /api/surokkha/claims (Protected)
router.get('/claims', requireAuth, async (req: AuthRequest, res: Response) => {
  if (isUsingMongoDB) {
    try {
      const claims = await InsuranceClaim.find().sort({ date: -1 });
      return res.json({ claims });
    } catch (error) {
      console.error('Error fetching claims in MongoDB:', error);
    }
  }
  const db = loadMockDB();
  res.json({ claims: db.claims });
});

// Helper handle subscription
const handleSubscribeAction = async (planIdStr: string, res: Response) => {
  const db = loadMockDB();
  
  // Try to find the plan
  let planName = 'সুরক্ষা স্বাস্থ্য বিমা';
  let planCoverage = '৳৫০,০০০ পর্যন্ত';
  let numericPlanId = 1;

  if (planIdStr.startsWith('plan-')) {
    numericPlanId = parseInt(planIdStr.slice(5), 10) || 1;
  } else {
    numericPlanId = parseInt(planIdStr, 10) || 1;
  }

  const plan = db.insurancePlans.find(p => p.id === numericPlanId);
  if (plan) {
    planName = plan.name;
    planCoverage = plan.coverage;
  }

  const newActive = {
    id: numericPlanId,
    name: planName,
    coverage: planCoverage,
    status: 'সক্রিয়' as const,
    startDate: new Date().toISOString().split('T')[0],
    premiumPaid: '৳৫০ (১ম মাস)'
  };

  db.activePlan = newActive;
  saveMockDB(db);

  return res.json({ message: 'সফলভাবে নিবন্ধিত', activePlan: newActive, plan: newActive });
};

// POST /api/surokkha/subscribe (Protected)
router.post(
  '/subscribe',
  requireAuth,
  [body('planId').notEmpty().withMessage('প্ল্যান বাছাই করুন')],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    await handleSubscribeAction(String(req.body.planId), res);
  }
);

// POST /api/surokkha/buy-plan (Protected - API client Alias)
router.post(
  '/buy-plan',
  requireAuth,
  [body('planId').notEmpty().withMessage('প্ল্যান বাছাই করুন')],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    await handleSubscribeAction(String(req.body.planId), res);
  }
);

// Helper handle claims
const handleClaimAction = async (planIdVal: string, amountVal: any, reasonVal: string, userId: string, res: Response) => {
  const claimId = `CLM-${Math.floor(10000 + Math.random() * 90000)}`;
  const dateStr = new Date().toISOString().split('T')[0];

  const db = loadMockDB();
  const plan = db.insurancePlans.find(p => p.id === parseInt(planIdVal, 10));
  const planName = plan ? plan.name : 'সুরক্ষা স্বাস্থ্য বিমা';

  const amountStr = typeof amountVal === 'number' && amountVal > 0 
    ? `৳${amountVal}` 
    : (String(amountVal).startsWith('৳') ? String(amountVal) : `৳${amountVal}`);

  const newClaim = {
    id: claimId,
    planId: parseInt(planIdVal, 10) || 1,
    planName,
    amount: amountStr === '৳0' || amountStr === '৳' ? '৳৪,৫০০' : amountStr, // default placeholder if 0
    reason: reasonVal,
    status: 'পেন্ডিং' as const,
    date: dateStr
  };

  if (isUsingMongoDB) {
    try {
      const claim = new InsuranceClaim(newClaim);
      await claim.save();

      // Create Notification Model
      const notification = new NotificationModel({
        userId,
        title: 'বিমা দাবি জমা',
        message: `আপনার ${newClaim.amount} পরিমাণের বিমা দাবিটি পর্যালোচনা করা হচ্ছে।`,
        type: 'claim',
        read: false
      });
      await notification.save();

      return res.json({ message: 'দাবি জমা দেওয়া হয়েছে', claim });
    } catch (error) {
      console.error('Error saving claim in MongoDB:', error);
    }
  }

  db.claims.unshift(newClaim);
  
  // Create Mock Notification
  const newNotification = {
    id: `ntf-${Math.floor(10000 + Math.random() * 90000)}`,
    userId,
    title: 'বিমা দাবি জমা',
    message: `আপনার ${newClaim.amount} পরিমাণের বিমা দাবিটি পর্যালোচনা করা হচ্ছে।`,
    type: 'claim',
    read: false,
    timestamp: new Date().toISOString()
  };
  if (!db.notifications) db.notifications = [];
  db.notifications.unshift(newNotification);

  saveMockDB(db);
  res.json({ message: 'দাবি জমা দেওয়া হয়েছে', claim: newClaim });
};

// POST /api/surokkha/claim (Protected)
router.post(
  '/claim',
  requireAuth,
  upload.single('document'),
  [
    body('reason').trim().notEmpty().withMessage('দাবির কারণ লিখুন')
  ],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    const { planId, amount, reason } = req.body;
    const userId = req.userId || 'usr-default';
    await handleClaimAction(String(planId || 1), amount !== undefined ? amount : 0, reason, userId, res);
  }
);

// POST /api/surokkha/claims (Protected - API client Alias)
router.post(
  '/claims',
  requireAuth,
  [
    body('reason').trim().notEmpty().withMessage('দাবির কারণ লিখুন'),
    body('amount').notEmpty().withMessage('টাকার পরিমাণ দিন')
  ],
  async (req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    const { planId, amount, reason } = req.body;
    const userId = req.userId || 'usr-default';
    await handleClaimAction(String(planId || 1), amount, reason, userId, res);
  }
);

export default router;
