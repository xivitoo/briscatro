import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function normalizeBase(rawBase?: string): string {
  if (!rawBase || rawBase.trim() === '') return '/';
  let b = rawBase.trim();
  if (!b.startsWith('/')) b = '/' + b;
  if (!b.endsWith('/')) b = b + '/';
  return b;
}

function walkFiles(dir: string, baseDir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, baseDir, out);
    } else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      // Avoid precaching sw.js itself or sourcemaps
      if (rel !== 'sw.js' && !rel.endsWith('.map')) {
        out.push(rel);
      }
    }
  }
  return out;
}

function briscatroPwaPlugin(basePath: string): Plugin {
  const buildVersion = `${Date.now().toString(36)}`;

  const manifestObject = {
    id: basePath,
    name: 'Briscatro by XivIoT',
    short_name: 'Briscatro by XivIoT',
    description:
      'Roguelike de construcción de mazos que fusiona la Brisca española con las sinergias y ritmo de Balatro. 100 % offline.',
    lang: 'es-ES',
    start_url: basePath,
    scope: basePath,
    display: 'standalone',
    orientation: 'any',
    theme_color: '#000000',
    background_color: '#000000',
    categories: ['games', 'entertainment'],
    icons: [
      {
        src: `${basePath}pwa-192x192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}pwa-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}pwa-maskable-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  return {
    name: 'briscatro-pwa-generator',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqUrl = (req.url || '').split('?')[0];
        if (reqUrl === `${basePath}manifest.webmanifest` || reqUrl === '/manifest.webmanifest') {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          res.end(JSON.stringify(manifestObject, null, 2));
          return;
        }
        if (reqUrl === `${basePath}sw.js` || reqUrl === '/sw.js') {
          const swTemplatePath = path.resolve(__dirname, 'public/sw.js');
          if (fs.existsSync(swTemplatePath)) {
            const raw = fs.readFileSync(swTemplatePath, 'utf-8');
            const injected = raw
              .replace(/__BASE_PATH__/g, basePath)
              .replace(/__BUILD_VERSION__/g, 'dev')
              .replace(/__PRECACHE_URLS__/g, JSON.stringify([basePath]));
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.end(injected);
            return;
          }
        }
        next();
      });
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;

      // 1. Write manifest.webmanifest
      fs.writeFileSync(
        path.join(distDir, 'manifest.webmanifest'),
        JSON.stringify(manifestObject, null, 2),
        'utf-8',
      );

      // 2. Collect real built assets in dist/ and inject into dist/sw.js
      const relFiles = walkFiles(distDir, distDir);
      const precacheUrls = Array.from(
        new Set([basePath, ...relFiles.map((f) => `${basePath}${f}`)]),
      );

      const swSrc = path.resolve(__dirname, 'public/sw.js');
      if (fs.existsSync(swSrc)) {
        const rawSw = fs.readFileSync(swSrc, 'utf-8');
        const builtSw = rawSw
          .replace(/__BASE_PATH__/g, basePath)
          .replace(/__BUILD_VERSION__/g, buildVersion)
          .replace(/__PRECACHE_URLS__/g, JSON.stringify(precacheUrls));
        fs.writeFileSync(path.join(distDir, 'sw.js'), builtSw, 'utf-8');
      }
    },
  };
}

export default defineConfig(() => {
  const basePath = normalizeBase(process.env.VITE_BASE_PATH);

  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      briscatroPwaPlugin(basePath),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
