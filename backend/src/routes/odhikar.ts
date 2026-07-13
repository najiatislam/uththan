import { Router, Request, Response } from 'express';
import { isUsingMongoDB, loadMockDB } from '../db';
import RightModel from '../models/Right';

const router = Router();

// GET /api/odhikar/rights (Public)
router.get('/rights', async (req: Request, res: Response) => {
  const { category, search } = req.query;

  if (isUsingMongoDB) {
    try {
      const filter: any = {};
      if (category) {
        filter.category = category;
      }
      if (search) {
        filter.$text = { $search: String(search) };
      }
      const rights = await RightModel.find(filter).sort({ createdAt: -1 });
      return res.json({ rights });
    } catch (error) {
      console.error('Error fetching rights from MongoDB:', error);
    }
  }

  // Fallback to local DB
  const db = loadMockDB();
  let filteredRights = [...db.rights];

  if (category) {
    // Map category queries between frontend tags and mock values if needed
    filteredRights = filteredRights.filter(r => r.category === category);
  }

  if (search) {
    const searchStr = String(search).toLowerCase();
    filteredRights = filteredRights.filter(r =>
      r.title.toLowerCase().includes(searchStr) ||
      r.description.toLowerCase().includes(searchStr) ||
      r.details.some(d => d.toLowerCase().includes(searchStr))
    );
  }

  // To match production interface expectations, translate keys to client expected fields:
  // _id, title, category, summary, details
  const rightsWithIds = filteredRights.map(r => ({
    _id: `r-${r.id}`,
    title: r.title,
    category: r.category,
    summary: r.description,
    details: r.details.join('\n')
  }));

  res.json({ rights: rightsWithIds });
});

// GET /api/odhikar/rights/:id (Public)
router.get('/rights/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  if (isUsingMongoDB) {
    try {
      const right = await RightModel.findById(id);
      if (right) return res.json({ right });
      return res.status(404).json({ error: 'অধিকার পাওয়া যায়নি' });
    } catch (error) {
      console.error('Error fetching right by ID in MongoDB:', error);
    }
  }

  const db = loadMockDB();
  const rawId = id.startsWith('r-') ? parseInt(id.slice(2), 10) : parseInt(id, 10);
  const right = db.rights.find(r => r.id === rawId);
  if (right) {
    return res.json({
      right: {
        _id: id,
        title: right.title,
        category: right.category,
        summary: right.description,
        details: right.details.join('\n')
      }
    });
  }
  res.status(404).json({ error: 'অধিকার পাওয়া যায়নি' });
});

export default router;
