import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  AiServiceError,
  FRIENDLY_AI_FALLBACK_MESSAGE,
  generateMockInterviewPrompt,
  generateNextGuidance,
  generatePersonalizedCareerExplanation,
  generatePersonalizedRoadmap,
  generateProjectPlan,
  generateTruthfulResumeAssist,
} from './server/geminiService.ts';

dotenv.config();

const PORT = 3000;
const app = express();

// Security headers suitable for iFrame preview and web runtime
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '100kb' }));

// Lightweight in-memory rate limiter for AI endpoints
const rateBucket = new Map<string, { count: number; resetAt: number }>();
function aiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || 'local';
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  if (entry.count >= 25) {
    res.status(429).json({
      ok: false,
      errorCode: 'AI_QUOTA_EXHAUSTED',
      message: FRIENDLY_AI_FALLBACK_MESSAGE,
    });
    return;
  }
  entry.count += 1;
  next();
}

const ProfileSummarySchema = z.object({
  educationStage: z.string().min(1).max(60),
  state: z.string().min(1).max(80),
  district: z.string().max(80).optional(),
  streamOrCourse: z.string().max(120).optional(),
  favoriteSubjects: z.array(z.string().max(80)).max(12).optional(),
  careerInterests: z.array(z.string().max(80)).max(12).optional(),
  existingSkills: z.array(z.string().max(80)).max(20).optional(),
  budgetBand: z.string().max(60).optional(),
  learningMode: z.string().max(40).optional(),
});

app.get('/api/health', (_req: Request, res: Response) => {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
  res.json({ ok: true, aiConfigured });
});

app.post('/api/ai/recommend-careers', aiRateLimiter, async (req: Request, res: Response) => {
  const Schema = z.object({
    profile: ProfileSummarySchema,
    interestsIdentified: z.array(z.string().max(120)).max(10),
    candidateCareers: z
      .array(
        z.object({
          id: z.string().max(60),
          title: z.string().max(140),
          eligibleClass10Pathways: z.array(z.string().max(80)).max(6),
          relevantDegrees: z.array(z.string().max(100)).max(6),
        })
      )
      .min(1)
      .max(4),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, errorCode: 'INVALID_INPUT', message: 'Invalid student profile payload.' });
    return;
  }

  try {
    const data = await generatePersonalizedCareerExplanation(parsed.data);
    res.json({ ok: true, data });
  } catch (err) {
    handleAiRouteError(err, res);
  }
});

app.post('/api/ai/generate-roadmap', aiRateLimiter, async (req: Request, res: Response) => {
  const Schema = z.object({
    profile: ProfileSummarySchema,
    career: z.object({
      id: z.string().max(60),
      title: z.string().max(140),
      coreSkills: z.array(z.string().max(100)).max(10),
      relevantDegrees: z.array(z.string().max(100)).max(8),
      entranceExams: z.array(z.string().max(100)).max(8),
    }),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, errorCode: 'INVALID_INPUT', message: 'Invalid roadmap request.' });
    return;
  }

  try {
    const data = await generatePersonalizedRoadmap(parsed.data);
    res.json({ ok: true, data });
  } catch (err) {
    handleAiRouteError(err, res);
  }
});

app.post('/api/ai/next-guidance', aiRateLimiter, async (req: Request, res: Response) => {
  const Schema = z.object({
    question: z.string().min(2).max(500),
    profile: ProfileSummarySchema,
    selectedCareerTitle: z.string().min(1).max(140),
    currentMilestoneTitle: z.string().max(160).optional(),
    completedMilestonesCount: z.number().int().min(0).max(50),
    totalMilestonesCount: z.number().int().min(1).max(50),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, errorCode: 'INVALID_INPUT', message: 'Please enter a valid question.' });
    return;
  }

  try {
    const data = await generateNextGuidance(parsed.data);
    res.json({ ok: true, data });
  } catch (err) {
    handleAiRouteError(err, res);
  }
});

app.post('/api/ai/project-planner', aiRateLimiter, async (req: Request, res: Response) => {
  const Schema = z.object({
    projectTitle: z.string().min(2).max(160),
    problemSolved: z.string().min(5).max(400),
    educationStage: z.string().min(1).max(60),
    existingSkills: z.array(z.string().max(80)).max(20),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, errorCode: 'INVALID_INPUT', message: 'Invalid project details.' });
    return;
  }

  try {
    const data = await generateProjectPlan(parsed.data);
    res.json({ ok: true, data });
  } catch (err) {
    handleAiRouteError(err, res);
  }
});

app.post('/api/ai/resume-assist', aiRateLimiter, async (req: Request, res: Response) => {
  const Schema = z.object({
    targetCareerTitle: z.string().min(1).max(140),
    educationStage: z.string().min(1).max(60),
    confirmedSkills: z.array(z.string().max(80)).max(25),
    projects: z.array(z.object({ title: z.string().max(120), summary: z.string().max(350) })).max(10),
    objective: z.string().max(500),
    requiredCareerSkills: z.array(z.string().max(80)).max(15),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, errorCode: 'INVALID_INPUT', message: 'Invalid resume details.' });
    return;
  }

  try {
    const data = await generateTruthfulResumeAssist(parsed.data);
    res.json({ ok: true, data });
  } catch (err) {
    handleAiRouteError(err, res);
  }
});

app.post('/api/ai/mock-interview', aiRateLimiter, async (req: Request, res: Response) => {
  const Schema = z.object({
    targetCareerTitle: z.string().min(1).max(140),
    educationStage: z.string().min(1).max(60),
    previousQuestion: z.string().max(400).optional(),
    studentAnswer: z.string().max(1200).optional(),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, errorCode: 'INVALID_INPUT', message: 'Invalid interview request.' });
    return;
  }

  try {
    const data = await generateMockInterviewPrompt(parsed.data);
    res.json({ ok: true, data });
  } catch (err) {
    handleAiRouteError(err, res);
  }
});

function handleAiRouteError(err: unknown, res: Response): void {
  if (err instanceof AiServiceError) {
    res.status(err.statusCode).json({
      ok: false,
      errorCode: err.code,
      message: err.message,
    });
    return;
  }
  res.status(503).json({
    ok: false,
    errorCode: 'AI_UNAVAILABLE',
    message: FRIENDLY_AI_FALLBACK_MESSAGE,
  });
}

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RIGHT PATH AI 2.0 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
