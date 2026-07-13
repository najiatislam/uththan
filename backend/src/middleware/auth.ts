import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
  userName?: string;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'অনুমতি নেই' });
  }
  
  const token = header.slice(7);
  const secret = process.env.JWT_SECRET || 'local_dev_secret';
  
  try {
    const payload = jwt.verify(token, secret) as {
      id: string;
      role: string;
      name?: string;
    };
    req.userId = payload.id;
    req.userRole = payload.role;
    req.userName = payload.name;
    next();
  } catch (error) {
    res.status(401).json({ error: 'টোকেন মেয়াদ উত্তীর্ণ বা অবৈধ' });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ error: 'শুধুমাত্র অ্যাডমিনের অনুমতি আছে' });
    }
    next();
  });
}
