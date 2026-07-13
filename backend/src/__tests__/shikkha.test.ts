import request from 'supertest';
import express from 'express';
import shikkhaRoutes from '../routes/shikkha';

const app = express();
app.use(express.json());
app.use('/api/shikkha', shikkhaRoutes);

describe('GET /api/shikkha/courses', () => {
  it('returns a list of courses', async () => {
    const res = await request(app).get('/api/shikkha/courses');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('courses');
    expect(Array.isArray(res.body.courses)).toBe(true);
  });
});
