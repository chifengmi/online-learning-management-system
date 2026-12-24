import Koa from 'koa';
import Router from '@koa/router';
import cors from '@koa/cors';
import bodyParser from 'koa-bodyparser';
import serveStatic from 'koa-static';
import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './database/init.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import courseRoutes from './routes/courses.js';
import studentRoutes from './routes/students.js';
import summaryRoutes from './routes/summary.js';
import staticRoutes from './routes/static.js';

const app = new Koa();
const router = new Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const clientDistPath = join(__dirname, '../../client/dist');
const clientIndexPath = join(clientDistPath, 'index.html');

initDatabase();

app.use(cors({ credentials: true }));
app.use(bodyParser());

app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    const status = err.status || 500;
    ctx.status = status;
    ctx.body = { code: status, msg: err.message || '服务器内部错误', data: null };
    console.error(`[${new Date().toISOString()}] ${err.message}`);
  }
});

router.use('/api/auth', authRoutes.routes());
router.use('/api/dashboard', dashboardRoutes.routes());
router.use('/api/courses', courseRoutes.routes());
router.use('/api/students', studentRoutes.routes());
router.use('/api/summary', summaryRoutes.routes());
router.use('/api/static', staticRoutes.routes());

app.use(router.routes());
app.use(router.allowedMethods());

// Production mode: serve the compiled React app from `client/dist`
if (existsSync(clientDistPath)) {
  app.use(serveStatic(clientDistPath));

  // SPA fallback: for non-API 404 paths, return index.html so router can handle it.
  app.use(async (ctx) => {
    if (ctx.status === 404 && !ctx.path.startsWith('/api')) {
      ctx.type = 'text/html';
      ctx.body = readFileSync(clientIndexPath, 'utf-8');
    }
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务端已启动: http://localhost:${PORT}`);
});
