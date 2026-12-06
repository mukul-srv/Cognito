require('dotenv').config();
const express = require('express');
const { clerkMiddleware, getAuth } = require('@clerk/express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
const os = require('os');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const fs = require('fs');
const fsp = fs.promises;

const app = express();
const PORT = Number(process.env.PORT) || 3030;
const productionAuthEnabled = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
if (productionAuthEnabled && (!process.env.CLERK_SECRET_KEY || !process.env.CLERK_PUBLISHABLE_KEY)) {
  throw new Error('Production API requires CLERK_SECRET_KEY and CLERK_PUBLISHABLE_KEY.');
}
if (productionAuthEnabled && !process.env.CORS_ORIGINS) {
  throw new Error('Production API requires CORS_ORIGINS for the deployed frontend.');
}
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_CHILD_OUTPUT_BYTES = 2 * 1024 * 1024;
const CHILD_TIMEOUT_MS = 90 * 1000;
const uploadDirectory = path.join(os.tmpdir(), 'cognito-uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

app.disable('x-powered-by');
const proxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(proxyHops) || proxyHops < 0) throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.');
if (proxyHops > 0) app.set('trust proxy', proxyHops);
if (productionAuthEnabled) app.use(clerkMiddleware());

const requireApiAuth = (req, res, next) => {
  if (!productionAuthEnabled) return next();
  if (!getAuth(req).isAuthenticated) return res.status(401).json({ error: 'Authentication required.' });
  return next();
};

const localProvidersEnabled = process.env.NODE_ENV !== 'production' && process.env.COGNITO_ENABLE_LOCAL_AI === 'true';
const requireProviderOptIn = (_req, res, next) => {
  if (productionAuthEnabled || localProvidersEnabled) return next();
  return res.status(503).json({ error: 'Local AI and video providers are disabled. Set COGNITO_ENABLE_LOCAL_AI=true to enable them.' });
};

app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
}));

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:4173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
}));
app.use(express.json({ limit: '2mb' }));

const upload = multer({
  dest: uploadDirectory,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter(_req, file, callback) {
    if (path.extname(file.originalname).toLowerCase() !== '.csv') {
      return callback(new Error('Only CSV files are supported.'));
    }
    return callback(null, true);
  },
});

const Groq = require('groq-sdk');
const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;
const SYSTEM_PROMPT = 'You are Cognito, an AI study assistant built to help students learn effectively. Explain concepts clearly, give examples, and adapt to the student’s level. Use markdown when it helps. Be concise but thorough.';

app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
app.get('/', (_req, res) => res.send('Cognito backend is running.'));

app.post('/api/chat', requireApiAuth, requireProviderOptIn, async (req, res) => {
  if (!groq) return res.status(503).json({ error: 'Chat service is not configured.' });

  const inputMessages = Array.isArray(req.body?.messages)
    ? req.body.messages
    : typeof req.body?.message === 'string'
      ? [{ role: 'user', content: req.body.message }]
      : null;

  if (!inputMessages?.length || inputMessages.length > 20) {
    return res.status(400).json({ error: 'Provide between 1 and 20 conversation messages.' });
  }

  let imageCount = 0;
  const validMessages = inputMessages.every((message) => {
    if (!message || !['user', 'assistant'].includes(message.role)) return false;
    if (typeof message.content === 'string') return message.content.trim().length > 0 && message.content.length <= 22000;
    if (message.role !== 'user' || !Array.isArray(message.content) || message.content.length < 1 || message.content.length > 4) return false;
    return message.content.every((part) => {
      if (part?.type === 'text') return typeof part.text === 'string' && part.text.length <= 22000;
      if (part?.type !== 'image_url' || typeof part.image_url?.url !== 'string') return false;
      let imageUrl;
      try {
        imageUrl = new URL(part.image_url.url);
      } catch (_error) {
        return false;
      }
      if (imageUrl.protocol !== 'https:' || imageUrl.hostname !== 'res.cloudinary.com') return false;
      imageCount += 1;
      return imageCount <= 3;
    });
  });
  if (!validMessages) {
    return res.status(400).json({ error: 'Messages must contain text up to 22,000 characters and up to three Cloudinary images.' });
  }

  try {
    const containsImage = inputMessages.some((message) => Array.isArray(message.content) && message.content.some((part) => part?.type === 'image_url'));
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...inputMessages],
      model: containsImage
        ? (process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b')
        : (process.env.GROQ_MODEL || 'openai/gpt-oss-120b'),
    });
    const reply = completion.choices[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) throw new Error('Provider returned an empty response');
    return res.json({ reply });
  } catch (error) {
    console.error('Chat provider request failed:', error.message);
    return res.status(502).json({ error: 'The chat service could not complete the request. Please try again.' });
  }
});

function runPython(scriptName, args, onResult) {
  const scriptPath = path.join(__dirname, scriptName);
  const child = spawn(process.env.PYTHON_BIN || (process.platform === 'win32' ? 'python' : 'python3'), [scriptPath, ...args], {
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  let settled = false;
  let outputExceeded = false;
  const finish = (error, output) => {
    if (settled) return;
    settled = true;
    clearTimeout(timeout);
    onResult(error, output, stderr);
  };
  const timeout = setTimeout(() => {
    child.kill('SIGKILL');
    finish(new Error('Processing timed out'));
  }, CHILD_TIMEOUT_MS);

  child.stdout.on('data', (chunk) => {
    stdout += chunk.toString();
    if (Buffer.byteLength(stdout) > MAX_CHILD_OUTPUT_BYTES) {
      outputExceeded = true;
      child.kill('SIGKILL');
      finish(new Error('Processing output exceeded the allowed size'));
    }
  });
  child.stderr.on('data', (chunk) => {
    if (Buffer.byteLength(stderr) < 16 * 1024) stderr += chunk.toString();
  });
  child.on('error', (error) => finish(error));
  child.on('close', (code) => {
    if (settled || outputExceeded) return;
    if (code !== 0) return finish(new Error('Processing failed'));
    return finish(null, stdout);
  });
}

app.post('/api/analyze/upload', requireApiAuth, (req, res) => {
  upload.single('file')(req, res, (uploadError) => {
    if (uploadError) {
      if (uploadError instanceof multer.MulterError && uploadError.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'CSV files must be 10 MB or smaller.' });
      }
      return res.status(400).json({ error: uploadError.message || 'Invalid upload.' });
    }
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const temporaryPath = req.file.path;
    runPython('analyzer_api.py', [temporaryPath], async (error, output, stderr) => {
      try {
        await fsp.unlink(temporaryPath);
      } catch (cleanupError) {
        if (cleanupError.code !== 'ENOENT') console.warn('Could not remove temporary upload:', cleanupError.message);
      }
      if (error) {
        console.error('CSV analysis failed:', error.message, stderr);
        return res.status(422).json({ error: error.message === 'Processing timed out' ? 'CSV analysis timed out.' : 'Could not analyze this CSV. Check the required columns and data.' });
      }
      try {
        const parsed = JSON.parse(output.trim());
        return res.json({ fileName: path.basename(req.file.originalname), fileType: req.file.mimetype, fileSize: req.file.size, analysis1: parsed.weak_topics || [] });
      } catch (_parseError) {
        console.error('CSV analysis returned invalid JSON.');
        return res.status(502).json({ error: 'Analysis returned an invalid response.' });
      }
    });
  });
});

app.post('/api/recommend', requireApiAuth, requireProviderOptIn, (req, res) => {
  const topic = req.body?.topic;
  if (typeof topic !== 'string' || !topic.trim() || topic.length > 200) {
    return res.status(400).json({ error: 'Provide a topic between 1 and 200 characters.' });
  }
  runPython('recommender_api.py', [topic.trim()], (error, output, stderr) => {
    if (error) {
      console.error('Video recommendation failed:', error.message, stderr);
      return res.status(502).json({ error: 'Could not retrieve video recommendations.' });
    }
    try {
      return res.json(JSON.parse(output.trim()));
    } catch (_parseError) {
      console.error('Video recommender returned invalid JSON.');
      return res.status(502).json({ error: 'Video recommendations returned an invalid response.' });
    }
  });
});

app.post('/api/summarize', requireApiAuth, requireProviderOptIn, (req, res) => {
  const videoUrl = req.body?.videoUrl;
  if (typeof videoUrl !== 'string' || videoUrl.length > 2048) {
    return res.status(400).json({ error: 'Provide a valid YouTube video URL.' });
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(videoUrl);
  } catch (_error) {
    return res.status(400).json({ error: 'Provide a valid YouTube video URL.' });
  }
  const allowedHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtube-nocookie.com']);
  if (!['http:', 'https:'].includes(parsedUrl.protocol) || !allowedHosts.has(parsedUrl.hostname.toLowerCase())) {
    return res.status(400).json({ error: 'Only YouTube video URLs are supported.' });
  }
  runPython('summarizer_api.py', [parsedUrl.toString()], (error, output, stderr) => {
    if (error) {
      console.error('Video summarization failed:', error.message, stderr);
      return res.status(502).json({ error: error.message === 'Processing timed out' ? 'Video summarization timed out.' : 'Could not summarize this video. Check that captions are available.' });
    }
    try {
      const result = JSON.parse(output.trim());
      if (result.error) return res.status(422).json({ error: result.error });
      if (typeof result.summary !== 'string' || !result.summary.trim()) throw new Error('Missing summary');
      return res.json({ summary: result.summary, title: result.title || null });
    } catch (_parseError) {
      console.error('Summarizer returned invalid JSON.');
      return res.status(502).json({ error: 'Summarizer returned an invalid response.' });
    }
  });
});

app.use((error, _req, res, _next) => {
  if (error?.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large.' });
  if (error?.message === 'Origin not allowed by CORS') return res.status(403).json({ error: 'Origin not allowed.' });
  console.error('Unhandled request error:', error.message);
  return res.status(500).json({ error: 'Unexpected server error.' });
});

if (require.main === module) {
  const server = app.listen(PORT, () => console.log(`Cognito backend listening on port ${PORT}`));

  function shutdown(signal) {
    console.log(`${signal} received; closing server.`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  }
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('uncaughtException', (error) => {
    console.error('Uncaught exception:', error);
    process.exit(1);
  });
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
    process.exit(1);
  });
}

module.exports = app;
