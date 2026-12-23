import express from 'express';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PHP_PKG_DIR = path.resolve(__dirname, 'darizina-php');

interface FileEntry {
  path: string;
  size: number;
  category: string;
}

function collectFiles(dir: string, base: string, out: FileEntry[] = []): FileEntry[] {
  if (!fs.existsSync(dir)) return out;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    const rel = path.relative(base, full).replace(/\\/g, '/');
    if (item.isDirectory()) {
      collectFiles(full, base, out);
    } else if (item.isFile()) {
      const stat = fs.statSync(full);
      const top = rel.includes('/') ? rel.split('/')[0] : 'root';
      out.push({ path: rel, size: stat.size, category: top });
    }
  }
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // List real native PHP 8.2+ package files
  app.get('/api/php-files', (_req, res) => {
    try {
      const files = collectFiles(PHP_PKG_DIR, PHP_PKG_DIR);
      const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
      res.json({ name: 'darizina-php-v1.0.0.zip', fileCount: files.length, totalBytes, files });
    } catch {
      res.status(500).json({ error: 'Unable to enumerate PHP package files.' });
    }
  });

  // Read single file safely with strict path-traversal check
  app.get('/api/php-file', (req, res) => {
    const reqPath = String(req.query.path ?? '');
    if (!reqPath || reqPath.includes('..') || path.isAbsolute(reqPath)) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }
    const resolved = path.resolve(PHP_PKG_DIR, reqPath);
    if (!resolved.startsWith(PHP_PKG_DIR + path.sep) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const content = fs.readFileSync(resolved, 'utf8');
    res.json({ path: reqPath, content });
  });

  // Stream a genuine ZIP archive of /darizina-php built on demand with Python zipfile
  app.get('/api/download-php-zip', (_req, res) => {
    const tmpZip = path.resolve('/tmp', `darizina-php-v1.0.0-${Date.now()}.zip`);
    const script = [
      'import os, sys, zipfile',
      'src, dst = sys.argv[1], sys.argv[2]',
      'with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zf:',
      '    for root, _, files in os.walk(src):',
      '        for fn in files:',
      '            fp = os.path.join(root, fn)',
      '            arc = os.path.join("darizina", os.path.relpath(fp, src))',
      '            zf.write(fp, arc)',
    ].join('\n');

    execFile('python3', ['-c', script, PHP_PKG_DIR, tmpZip], (err) => {
      if (err || !fs.existsSync(tmpZip)) {
        res.status(500).json({ error: 'Failed to generate ZIP archive.' });
        return;
      }
      res.download(tmpZip, 'darizina-php-v1.0.0.zip', () => {
        fs.unlink(tmpZip, () => undefined);
      });
    });
  });

  // Serve production build or Vite middleware in development
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`DariZina server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error(err);
  process.exit(1);
});
