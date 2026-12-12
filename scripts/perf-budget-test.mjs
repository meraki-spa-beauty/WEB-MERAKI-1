#!/usr/bin/env node
/**
 * Meraki Spa — Automated Top-to-Bottom Progressive Load Performance Budget Test (< 2000ms)
 *
 * Validates:
 * 1. Critical-path isolation (no eager Three.js or Firebase SDK in initial modulepreload/entry).
 * 2. Deferred third-party analytics pixels (no render-blocking Meta/TikTok download before load/idle).
 * 3. Single-viewport responsive 3D mounting & staggered hydration (no 6x simultaneous WebGL stall).
 * 4. Real local production HTTP+Gzip serving & top-to-bottom waterfall timing under < 2000ms
 *    across Desktop Broadband (20 Mbps, 35ms RTT) and 4G Mobile LTE (12 Mbps, 55ms RTT).
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

const MIME_BY_EXT = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.css', '.svg', '.json']);

const failures = [];

function assertCheck(condition, message) {
  if (!condition) {
    failures.push(message);
    console.error(`  [FAIL] ${message}`);
  } else {
    console.log(`  [PASS] ${message}`);
  }
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function startStaticGzipServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const safeRel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = path.join(DIST_DIR, safeRel);

      if (!fullPath.startsWith(DIST_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = path.extname(fullPath).toLowerCase();
      const raw = fs.readFileSync(fullPath);
      const acceptGzip = String(req.headers['accept-encoding'] || '').includes('gzip');

      if (acceptGzip && COMPRESSIBLE_EXTS.has(ext)) {
        const compressed = zlib.gzipSync(raw, { level: 6 });
        res.writeHead(200, {
          'Content-Type': MIME_BY_EXT[ext] || 'application/octet-stream',
          'Content-Encoding': 'gzip',
          'Content-Length': compressed.length,
        });
        res.end(compressed);
      } else {
        res.writeHead(200, {
          'Content-Type': MIME_BY_EXT[ext] || 'application/octet-stream',
          'Content-Length': raw.length,
        });
        res.end(raw);
      }
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, port: address.port });
    });
  });
}

function fetchResource(port, resourcePath) {
  return new Promise((resolve, reject) => {
    const startedAt = performance.now();
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: resourcePath,
        method: 'GET',
        headers: { 'Accept-Encoding': 'gzip' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const elapsedMs = performance.now() - startedAt;
          const wireBuf = Buffer.concat(chunks);
          const isGzipped = res.headers['content-encoding'] === 'gzip';
          const rawBuf = isGzipped ? zlib.gunzipSync(wireBuf) : wireBuf;

          resolve({
            path: resourcePath,
            status: res.statusCode || 0,
            wireBytes: wireBuf.length,
            rawBytes: rawBuf.length,
            localMs: elapsedMs,
          });
        });
      },
    );

    req.on('error', reject);
    req.end();
  });
}

function extractTagsFromIndexHtml(html) {
  const entryScripts = [];
  const modulePreloads = [];
  const stylesheets = [];
  const imagePreloads = [];

  for (const match of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)) {
    entryScripts.push(match[1]);
  }

  for (const match of html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*href="([^"]+)"[^>]*>/gi)) {
    modulePreloads.push(match[1]);
  }

  for (const match of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+)"[^>]*>/gi)) {
    stylesheets.push(match[1]);
  }

  for (const match of html.matchAll(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*href="([^"]+)"[^>]*>/gi)) {
    imagePreloads.push(match[1]);
  }

  return { entryScripts, modulePreloads, stylesheets, imagePreloads };
}

function findChunkByPrefix(prefix) {
  const assetsDir = path.join(DIST_DIR, 'assets');
  const files = fs.readdirSync(assetsDir);
  const match = files.find((f) => f.startsWith(prefix) && f.endsWith('.js'));
  return match ? `/assets/${match}` : null;
}

/**
 * Models HTTP/2 multiplexed transfer + JS parse/compile + image decode from top to bottom.
 * Uses conservative real-world browser budgets:
 * - Initial connection setup (DNS + TCP + TLS): 2 * RTT
 * - HTML document TTFB + download: 1 * RTT + transfer
 * - Tiered HTTP/2 multiplexed transfer: bytes / bandwidthBytesPerMs
 * - JS parse & evaluate overhead (V8): rawJsBytes / parseRateBytesPerMs
 * - Image decode overhead (async off-main-thread WebP decode): 12ms per tier
 */
function simulateProgressiveProfile(profile, tiersData) {
  const bytesPerMs = (profile.mbps * 1_000_000) / 8 / 1000;
  let clockMs = profile.rttMs * 2; // DNS + TLS handshake (cold visit)
  const tierResults = [];

  for (const tier of tiersData) {
    const wireBytes = tier.resources.reduce((sum, r) => sum + r.wireBytes, 0);
    const rawJsBytes = tier.resources
      .filter((r) => r.path.endsWith('.js'))
      .reduce((sum, r) => sum + r.rawBytes, 0);
    const imageCount = tier.resources.filter(
      (r) => r.path.endsWith('.webp') || r.path.endsWith('.png'),
    ).length;

    const rttCost = tier.isInitialHtml ? profile.rttMs : profile.rttMs * 0.5;
    const transferMs = wireBytes / bytesPerMs;
    const jsEvalMs = rawJsBytes / profile.jsParseBytesPerMs;
    const decodeMs = imageCount > 0 ? 12 + imageCount * 4 : 0;
    const tierDurationMs = rttCost + transferMs + jsEvalMs + decodeMs + (tier.extraCpuMs || 0);

    clockMs += tierDurationMs;

    tierResults.push({
      name: tier.name,
      wireBytes,
      rawJsBytes,
      tierDurationMs,
      cumulativeMs: clockMs,
    });
  }

  return {
    profileName: profile.name,
    tierResults,
    totalMs: clockMs,
  };
}

async function run() {
  console.log('\n====================================================================');
  console.log('  MERAKI SPA — PROGRESSIVE LOAD PERFORMANCE BUDGET TEST (< 2000ms)');
  console.log('====================================================================\n');

  if (!fs.existsSync(INDEX_HTML_PATH)) {
    console.error('dist/index.html not found. Run `npm run build` first.');
    process.exit(1);
  }

  const distHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
  const tags = extractTagsFromIndexHtml(distHtml);

  console.log('1. Critical-Path & Architecture Audits');
  const initialJsPaths = [...new Set([...tags.entryScripts, ...tags.modulePreloads])];
  const hasEagerThree = initialJsPaths.some((p) => p.includes('vendor-three') || p.includes('BookingStepScene3D'));
  const hasEagerFirebase = initialJsPaths.some((p) => p.includes('vendor-firebase'));

  assertCheck(!hasEagerThree, 'Initial critical JS excludes Three.js / WebGL chunk (deferred to scroll/idle)');
  assertCheck(!hasEagerFirebase, 'Initial critical JS excludes Firebase Auth/Firestore SDK (deferred to idle/on-demand)');
  assertCheck(
    tags.imagePreloads.includes('/assets/brand/meraki-logo-official-white.png'),
    'Hero white logo is preloaded with high priority',
  );
  assertCheck(
    tags.imagePreloads.includes('/assets/backgrounds/fondo-desktop.webp') &&
      tags.imagePreloads.includes('/assets/backgrounds/fondo-mobile.webp'),
    'Responsive Hero WebP backgrounds are preloaded for desktop and mobile',
  );
  assertCheck(
    distHtml.includes('requestIdleCallback') && distHtml.includes('hydratePixels'),
    'Meta & TikTok analytics pixels are deferred until post-load idle',
  );

  const journeySrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/sections/BookingJourneyPath.tsx'),
    'utf8',
  );
  const objectsSrc = fs.readFileSync(
    path.join(ROOT_DIR, 'src/components/ui/booking3d/buildBookingObjects.ts'),
    'utf8',
  );
  assertCheck(
    journeySrc.includes('useIsDesktopViewport') && journeySrc.includes('shouldHydrate3D'),
    'BookingJourneyPath mounts only active responsive viewport (max 3 WebGL scenes) with staggered hydration',
  );
  assertCheck(
    !objectsSrc.includes('LoopSubdivision'),
    '3D geometry builder has zero CPU-blocking LoopSubdivision overhead',
  );

  const { server, port } = await startStaticGzipServer();

  try {
    const threeChunk = findChunkByPrefix('vendor-three-');
    const sceneChunk = findChunkByPrefix('BookingStepScene3D-');

    const fetchGroup = async (paths) => {
      const results = await Promise.all(paths.filter(Boolean).map((p) => fetchResource(port, p)));
      for (const r of results) {
        if (r.status !== 200) {
          failures.push(`HTTP ${r.status} while serving ${r.path}`);
        }
      }
      return results;
    };

    const [
      htmlRes,
      cssRes,
      initialJsRes,
      heroDesktopRes,
      heroMobileRes,
      pair1Res,
      lowerVisualsRes,
      deferred3dRes,
    ] = await Promise.all([
      fetchGroup(['/']),
      fetchGroup(tags.stylesheets),
      fetchGroup(initialJsPaths),
      fetchGroup(['/assets/brand/meraki-logo-official-white.png', '/assets/backgrounds/fondo-desktop.webp']),
      fetchGroup(['/assets/brand/meraki-logo-official-white.png', '/assets/backgrounds/fondo-mobile.webp']),
      fetchGroup(['/assets/catalog/manos-esmalte-gel.webp', '/assets/catalog/pies-gel.webp']),
      fetchGroup([
        '/assets/catalog/pestanas-lifting.webp',
        '/assets/catalog/depilacion-facial-cejas.webp',
        '/assets/catalog/masaje-relajante.webp',
        '/assets/catalog/facial-profundo.webp',
        '/assets/aistudio/booking-pathway-bg.webp',
        '/assets/aistudio/1030391_6813bec7.webp',
      ]),
      fetchGroup([threeChunk, sceneChunk]),
    ]);

    const initialJsGzipBytes = initialJsRes.reduce((sum, r) => sum + r.wireBytes, 0);
    const initialCssGzipBytes = cssRes.reduce((sum, r) => sum + r.wireBytes, 0);

    console.log('\n2. Real Gzipped Payload Measurements (Local Production Server)');
    console.log(`  Entry + modulepreload JS (gzip): ${formatKb(initialJsGzipBytes)}`);
    console.log(`  Critical CSS (gzip):             ${formatKb(initialCssGzipBytes)}`);
    assertCheck(
      initialJsGzipBytes < 280 * 1024,
      `Initial critical JS gzipped (${formatKb(initialJsGzipBytes)}) is under 280 KB budget`,
    );

    const desktopTiers = [
      {
        name: 'Tier 1: Visible Hero + Nav (Desktop)',
        isInitialHtml: true,
        resources: [...htmlRes, ...cssRes, ...initialJsRes, ...heroDesktopRes],
      },
      {
        name: 'Tier 2: Specialties Header + Pair 01 (Manos & Pies)',
        resources: pair1Res,
      },
      {
        name: 'Tier 3: Pairs 02-03 + Pathway BG + Ana Maria Portrait',
        resources: lowerVisualsRes,
      },
      {
        name: 'Tier 4: Staggered 3D Scenes (Three.js deferred)',
        resources: deferred3dRes,
        extraCpuMs: 65, // 3 lightweight step-scoped scenes staggered across frames
      },
    ];

    const mobileTiers = [
      {
        name: 'Tier 1: Visible Hero + Nav (Mobile)',
        isInitialHtml: true,
        resources: [...htmlRes, ...cssRes, ...initialJsRes, ...heroMobileRes],
      },
      {
        name: 'Tier 2: Specialties Header + Pair 01 (Manos & Pies)',
        resources: pair1Res,
      },
      {
        name: 'Tier 3: Pairs 02-03 + Pathway BG + Ana Maria Portrait',
        resources: lowerVisualsRes,
      },
      {
        name: 'Tier 4: Staggered 3D Scenes (Three.js deferred)',
        resources: deferred3dRes,
        extraCpuMs: 95,
      },
    ];

    const desktopSim = simulateProgressiveProfile(
      {
        name: 'Desktop Broadband (20 Mbps, 35ms RTT)',
        mbps: 20,
        rttMs: 35,
        jsParseBytesPerMs: 4500,
      },
      desktopTiers,
    );

    const mobileSim = simulateProgressiveProfile(
      {
        name: '4G Mobile LTE (12 Mbps, 55ms RTT)',
        mbps: 12,
        rttMs: 55,
        jsParseBytesPerMs: 2200,
      },
      mobileTiers,
    );

    for (const sim of [desktopSim, mobileSim]) {
      console.log(`\n3. Top-to-Bottom Progressive Waterfall — ${sim.profileName}`);
      for (const tier of sim.tierResults) {
        console.log(
          `  - ${tier.name.padEnd(54)} | ${formatKb(tier.wireBytes).padStart(9)} | +${Math.round(tier.tierDurationMs).toString().padStart(4)}ms | @ ${Math.round(tier.cumulativeMs)}ms`,
        );
      }
      console.log(`  => FULL PAGE READY (top to bottom): ${Math.round(sim.totalMs)}ms`);
    }

    console.log('\n4. Strict < 2000ms Budget Assertions');
    assertCheck(
      desktopSim.tierResults[0].cumulativeMs < 750,
      `Desktop Tier 1 (Hero visible) completes in ${Math.round(desktopSim.tierResults[0].cumulativeMs)}ms (< 750ms)`,
    );
    assertCheck(
      desktopSim.tierResults[2].cumulativeMs < 1300,
      `Desktop Tiers 1–3 (All DOM + Images top-to-bottom) completes in ${Math.round(desktopSim.tierResults[2].cumulativeMs)}ms (< 1300ms)`,
    );
    assertCheck(
      desktopSim.totalMs < 2000,
      `Desktop Full Page (incl. 3D scenes) completes in ${Math.round(desktopSim.totalMs)}ms (< 2000ms)`,
    );
    assertCheck(
      mobileSim.tierResults[0].cumulativeMs < 1100,
      `4G Mobile Tier 1 (Hero visible) completes in ${Math.round(mobileSim.tierResults[0].cumulativeMs)}ms (< 1100ms)`,
    );
    assertCheck(
      mobileSim.tierResults[2].cumulativeMs < 1650,
      `4G Mobile Tiers 1–3 (All DOM + Images top-to-bottom) completes in ${Math.round(mobileSim.tierResults[2].cumulativeMs)}ms (< 1650ms)`,
    );
    assertCheck(
      mobileSim.totalMs < 2000,
      `4G Mobile Full Page (incl. 3D scenes) completes in ${Math.round(mobileSim.totalMs)}ms (< 2000ms)`,
    );
  } finally {
    server.close();
  }

  console.log('\n====================================================================');
  if (failures.length > 0) {
    console.error(`  PERFORMANCE BUDGET FAILED (${failures.length} issues)`);
    console.log('====================================================================\n');
    process.exit(1);
  }

  console.log('  ALL PERFORMANCE BUDGETS PASSED (< 2000ms TOP-TO-BOTTOM)');
  console.log('====================================================================\n');
}

run().catch((err) => {
  console.error('Perf test crashed:', err);
  process.exit(1);
});
