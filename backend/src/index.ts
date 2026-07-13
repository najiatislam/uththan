import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { connectDB } from './db';

// Import routes
import authRoutes from './routes/auth';
import shikkhaRoutes from './routes/shikkha';
import odhikarRoutes from './routes/odhikar';
import surokkhaRoutes from './routes/surokkha';
import bondhonRoutes from './routes/bondhon';
import notificationRoutes from './routes/notifications';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const PUBLIC_API_URL = process.env.PUBLIC_API_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}/api`;

// Security Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: { error: 'অনেক বেশি অনুরোধ পাঠানো হয়েছে। অনুগ্রহ করে ১৫ মিনিট পর আবার চেষ্টা করুন।' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Swagger Documentation setup
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: '🌱 Uththan API Documentation',
      version: '1.0.0',
      description: 'REST API endpoints for the Uththan Dalit community portal.',
    },
    servers: [{ url: PUBLIC_API_URL }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
});
app.use('/api/docs', swaggerUi.serveFiles(swaggerSpec), swaggerUi.setup(swaggerSpec));

// Routes Configuration
app.use('/api/auth', authRoutes);
app.use('/api/shikkha', shikkhaRoutes);
app.use('/api/odhikar', odhikarRoutes);
app.use('/api/surokkha', surokkhaRoutes);
app.use('/api/bondhon', bondhonRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Health Check
app.get('/', (req, res) => {
  res.json({ message: 'Uththan API is running' });
});

// Global 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ error: 'পথ পাওয়া যায়নি' });
});

// Global Exception Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'অভ্যন্তরীণ সার্ভার ত্রুটি ঘটেছে' });
});

// Connect to Database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📑 API documentation live at ${PUBLIC_API_URL}/docs`);
  });
}).catch((error) => {
  console.error('Failed to initialize server:', error);
});
