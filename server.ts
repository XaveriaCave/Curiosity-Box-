import express from 'express';
import http from 'http';
import path from 'path';
import cors from 'cors';
import { GoogleGenAI, Type } from '@google/genai';
import { initializeApp as initializeAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

// Load fallback projectId & databaseId from firebase-applet-config.json if present
let appletConfig: { projectId?: string; firestoreDatabaseId?: string } = {};
try {
  const cfgPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    appletConfig = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
  }
} catch (err) {
  console.warn('Could not read firebase-applet-config.json:', err);
}

const FIREBASE_PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID || appletConfig.projectId || '';
const FIRESTORE_DATABASE_ID =
  process.env.FIREBASE_DATABASE_ID || appletConfig.firestoreDatabaseId || '(default)';

// Initialize Firebase Admin SDK for ID token verification (no IAM required for verifyIdToken)
const adminApp = getAdminApps().length
  ? getAdminApp()
  : initializeAdminApp(FIREBASE_PROJECT_ID ? { projectId: FIREBASE_PROJECT_ID } : undefined);

const DAILY_QUIZ_LIMIT = 10;
const MAX_TOPIC_LENGTH = 200;
const MAX_CONTENT_LENGTH = 4000;

// In-memory rate guard complementing Firestore daily quota tracking
const memoryQuotaCache = new Map<string, { dateKey: string; count: number }>();

function getUtcDateKey(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Enforces and increments the per-user daily quiz quota in Firestore using the
 * caller's verified Firebase ID token via the Firestore REST API.
 */
async function checkAndIncrementFirestoreQuota(
  uid: string,
  idToken: string
): Promise<{ allowed: boolean; count: number; limit: number }> {
  const dateKey = getUtcDateKey();

  const cached = memoryQuotaCache.get(uid);
  if (cached && cached.dateKey === dateKey && cached.count >= DAILY_QUIZ_LIMIT) {
    return { allowed: false, count: cached.count, limit: DAILY_QUIZ_LIMIT };
  }

  if (!FIREBASE_PROJECT_ID) {
    const nextCount = (cached && cached.dateKey === dateKey ? cached.count : 0) + 1;
    memoryQuotaCache.set(uid, { dateKey, count: nextCount });
    return { allowed: nextCount <= DAILY_QUIZ_LIMIT, count: nextCount, limit: DAILY_QUIZ_LIMIT };
  }

  const dbSegment = FIRESTORE_DATABASE_ID || '(default)';
  const docName = `projects/${FIREBASE_PROJECT_ID}/databases/${dbSegment}/documents/users/${uid}/quizQuota/${dateKey}`;
  const docUrl = `https://firestore.googleapis.com/v1/${docName}`;

  try {
    let currentCount = 0;
    const getRes = await fetch(docUrl, {
      method: 'GET',
      headers: { Authorization: `Bearer ${idToken}` },
    });

    if (getRes.ok) {
      const docJson: any = await getRes.json();
      const rawCount = docJson?.fields?.count?.integerValue;
      currentCount = rawCount ? parseInt(String(rawCount), 10) || 0 : 0;
    } else if (getRes.status !== 404) {
      throw new Error(`Firestore quota read returned ${getRes.status}`);
    }

    if (currentCount >= DAILY_QUIZ_LIMIT) {
      memoryQuotaCache.set(uid, { dateKey, count: currentCount });
      return { allowed: false, count: currentCount, limit: DAILY_QUIZ_LIMIT };
    }

    const nextCount = currentCount + 1;
    const commitUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${dbSegment}/documents:commit`;
    const commitBody = {
      writes: [
        {
          update: {
            name: docName,
            fields: {
              uid: { stringValue: uid },
              dateKey: { stringValue: dateKey },
              count: { integerValue: String(nextCount) },
            },
          },
          updateMask: {
            fieldPaths: ['uid', 'dateKey', 'count'],
          },
          updateTransforms: [
            {
              fieldPath: 'updatedAt',
              setToServerValue: 'REQUEST_TIME',
            },
          ],
          currentDocument: currentCount === 0 ? { exists: false } : { exists: true },
        },
      ],
    };

    const commitRes = await fetch(commitUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commitBody),
    });

    if (!commitRes.ok) {
      const errText = await commitRes.text();
      console.warn('Firestore quota commit warning:', commitRes.status, errText);
      // Fall back to in-memory counter if quota write was denied due to race/rules
      const fallbackCount = (cached && cached.dateKey === dateKey ? cached.count : currentCount) + 1;
      memoryQuotaCache.set(uid, { dateKey, count: fallbackCount });
      return {
        allowed: fallbackCount <= DAILY_QUIZ_LIMIT,
        count: fallbackCount,
        limit: DAILY_QUIZ_LIMIT,
      };
    }

    memoryQuotaCache.set(uid, { dateKey, count: nextCount });
    return { allowed: true, count: nextCount, limit: DAILY_QUIZ_LIMIT };
  } catch (err) {
    console.warn('Quota check fallback to memory:', err);
    const fallbackCount = (cached && cached.dateKey === dateKey ? cached.count : 0) + 1;
    memoryQuotaCache.set(uid, { dateKey, count: fallbackCount });
    return {
      allowed: fallbackCount <= DAILY_QUIZ_LIMIT,
      count: fallbackCount,
      limit: DAILY_QUIZ_LIMIT,
    };
  }
}

interface ValidatedQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function validateQuizQuestions(raw: unknown): ValidatedQuestion[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const validated: ValidatedQuestion[] = [];

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as any;
    if (!item || typeof item !== 'object') return null;
    if (typeof item.question !== 'string' || !item.question.trim()) return null;
    if (!Array.isArray(item.options) || item.options.length !== 4) return null;
    if (item.options.some((opt: unknown) => typeof opt !== 'string' || !opt.trim())) return null;
    if (
      typeof item.correctIndex !== 'number' ||
      !Number.isInteger(item.correctIndex) ||
      item.correctIndex < 0 ||
      item.correctIndex > 3
    ) {
      return null;
    }
    if (typeof item.explanation !== 'string' || !item.explanation.trim()) return null;

    validated.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `q_${Date.now()}_${i}`,
      question: item.question.trim(),
      options: item.options.map((o: string) => o.trim()),
      correctIndex: item.correctIndex,
      explanation: item.explanation.trim(),
    });
  }

  return validated;
}

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 3000;

// CORS configuration: allow configured Firebase Hosting domains, APP_URL, and local dev
const defaultAllowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  ...(FIREBASE_PROJECT_ID
    ? [
        `https://${FIREBASE_PROJECT_ID}.web.app`,
        `https://${FIREBASE_PROJECT_ID}.firebaseapp.com`,
      ]
    : []),
  ...(process.env.APP_URL ? [process.env.APP_URL] : []),
  ...(process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : []),
];
const allowedOriginSet = new Set(defaultAllowedOrigins);

app.use(
  cors<express.Request>((req, callback) => {
    const origin = req.headers.origin;
    const baseOptions = {
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    };

    // Allow same-origin / server-to-server requests with no Origin header
    if (!origin) {
      return callback(null, { ...baseOptions, origin: true });
    }

    let isAllowed = allowedOriginSet.has(origin);
    if (!isAllowed) {
      try {
        const parsedOrigin = new URL(origin);
        const requestHost = req.get('host');
        if (
          (parsedOrigin.protocol === 'https:' || parsedOrigin.protocol === 'http:') &&
          requestHost &&
          parsedOrigin.host === requestHost
        ) {
          isAllowed = true;
        }
      } catch {
        isAllowed = false;
      }
    }

    if (isAllowed) {
      return callback(null, { ...baseOptions, origin: true });
    }
    return callback(new Error('Origin not allowed by CORS'));
  })
);

app.use(express.json({ limit: '64kb' }));

// API: Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// API: Authenticated, rate-limited Server-side Gemini Quiz proxy
app.post('/api/generate-quiz', async (req, res) => {
  try {
    // 1. Verify Firebase ID Token
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    }
    const idToken = authHeader.slice(7).trim();
    if (!idToken) {
      return res.status(401).json({ error: 'Authentication required. Empty token.' });
    }

    let uid: string;
    try {
      const decoded = await getAdminAuth(adminApp).verifyIdToken(idToken);
      uid = decoded.uid;
    } catch (verifyErr) {
      console.warn('Invalid Firebase ID token:', verifyErr);
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }

    // 2. Validate and cap input lengths
    const { topic, contentText, questionCount = 4 } = req.body || {};
    if (typeof topic !== 'string' || !topic.trim()) {
      return res.status(400).json({ error: 'Topic must be a non-empty string.' });
    }
    if (contentText !== undefined && typeof contentText !== 'string') {
      return res.status(400).json({ error: 'contentText must be a string.' });
    }

    const safeTopic = topic.trim().slice(0, MAX_TOPIC_LENGTH);
    const safeContent = typeof contentText === 'string' ? contentText.trim().slice(0, MAX_CONTENT_LENGTH) : '';
    const safeCount = Math.min(8, Math.max(1, Number.isFinite(Number(questionCount)) ? Math.round(Number(questionCount)) : 4));

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: 'Server GEMINI_API_KEY is not configured. Using curated fallback or supply a personal key in Settings.',
      });
    }

    // 3. Enforce per-user daily limit in Firestore
    const quota = await checkAndIncrementFirestoreQuota(uid, idToken);
    if (!quota.allowed) {
      return res.status(429).json({
        error: `Daily AI quiz limit (${quota.limit}/day) reached. Add your own Gemini key in Settings for unlimited quizzes or try again tomorrow.`,
        limit: quota.limit,
        used: quota.count,
      });
    }

    // 4. Call Gemini via @google/genai with structured JSON schema
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `You are an expert computer science and STEM instructor.
Generate a ${safeCount}-question multiple-choice quiz based strictly on the topic and study material below.

Topic: ${safeTopic}
Material:
"""
${safeContent || safeTopic}
"""

Requirements:
- Each question must test conceptual understanding.
- Provide exactly 4 answer options per question.
- Provide correctIndex as an integer from 0 to 3.
- Provide a concise explanation.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
      },
    });

    const rawText = (response.text || '[]').trim();
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return res.status(502).json({ error: 'AI returned invalid JSON.' });
    }

    const validated = validateQuizQuestions(parsed);
    if (!validated) {
      return res.status(502).json({ error: 'AI quiz response failed schema validation.' });
    }

    return res.json({
      questions: validated.slice(0, safeCount),
      quota: {
        used: quota.count,
        limit: quota.limit,
        remaining: Math.max(0, quota.limit - quota.count),
      },
    });
  } catch (err: any) {
    console.error('Server quiz generation error:', err);
    return res.status(500).json({ error: 'Failed to generate quiz. Please try again.' });
  }
});

// Vite middleware setup (dev) vs static dist/ serving (production)
async function startServer() {
  const httpServer = http.createServer(app);
  const isCompiledServer = path.basename(process.argv[1] || '') === 'server.cjs';

  if (process.env.NODE_ENV !== 'production' && !isCompiledServer) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ...(disableHmr
          ? { hmr: false, ws: false }
          : { hmr: { server: httpServer } }),
      },
      appType: 'spa',
    });

    if (disableHmr) {
      app.get('/@vite/client', async (req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) return next();
          const patchedCode = result.code.replace(
            /const transport = normalizeModuleRunnerTransport\([\s\S]*?\n\);/,
            `const transport = normalizeModuleRunnerTransport({
  async connect() {},
  async disconnect() {},
  send() {}
});`
          );
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-cache');
          return res.send(patchedCode);
        } catch (err) {
          return next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Curiousity Box.io server running on http://localhost:${PORT}`);
  });
}

startServer();
