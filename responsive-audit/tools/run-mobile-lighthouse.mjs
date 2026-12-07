import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { startDistServer } from '../../audit/tools/static-server.mjs';

const require = createRequire(resolve('audit', 'tools', 'package.json'));
const lighthouse = require('lighthouse').default ?? require('lighthouse');
const chromeLauncher = require('chrome-launcher');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const phaseArgIdx = process.argv.indexOf('--phase');
const phase = phaseArgIdx >= 0 ? process.argv[phaseArgIdx + 1] : 'before';
if (!['before', 'after'].includes(phase)) {
  throw new Error('Usage: node run-mobile-lighthouse.mjs --phase before|after');
}

const reportsRoot = resolve('responsive-audit', 'reports', phase);
await mkdir(reportsRoot, { recursive: true });

const ROUTES = [
  { slug: 'home', path: '/', runs: 3 },
  { slug: 'work', path: '/work', runs: 2 },
  { slug: 'services', path: '/services', runs: 2 },
  { slug: 'about', path: '/about', runs: 2 },
  { slug: 'blogs', path: '/blogs', runs: 2 },
  { slug: 'contact', path: '/contact', runs: 2 },
];

function median(values) {
  const valid = values.filter((v) => typeof v === 'number' && !Number.isNaN(v)).sort((a, b) => a - b);
  if (!valid.length) return null;
  const mid = Math.floor(valid.length / 2);
  return valid.length % 2 === 0 ? (valid[mid - 1] + valid[mid]) / 2 : valid[mid];
}

function summarize(lhr) {
  const cats = lhr.categories;
  const audits = lhr.audits;
  const lcpElem = audits['largest-contentful-paint-element']?.details?.items?.[0];
  const a11yFails = (cats.accessibility?.auditRefs || [])
    .map((ref) => audits[ref.id])
    .filter((a) => a && a.score !== null && a.score < 1)
    .map((a) => ({ id: a.id, title: a.title, count: a.details?.items?.length ?? 0 }));
  const agenticCat = cats['agentic-browsing'];
  const agenticAudits = (agenticCat?.auditRefs || []).map((ref) => audits[ref.id]);

  return {
    scores: {
      performance: Math.round((cats.performance?.score ?? 0) * 100),
      accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round((cats['best-practices']?.score ?? 0) * 100),
      seo: Math.round((cats.seo?.score ?? 0) * 100),
      agenticPassed: agenticAudits.filter((a) => a?.score === 1).length,
      agenticApplicable: agenticAudits.filter((a) => a?.score !== null && a?.score !== undefined).length,
    },
    metrics: {
      fcpMs: Math.round(audits['first-contentful-paint']?.numericValue ?? 0),
      lcpMs: Math.round(audits['largest-contentful-paint']?.numericValue ?? 0),
      speedIndexMs: Math.round(audits['speed-index']?.numericValue ?? 0),
      tbtMs: Math.round(audits['total-blocking-time']?.numericValue ?? 0),
      cls: Number((audits['cumulative-layout-shift']?.numericValue ?? 0).toFixed(4)),
      totalByteWeight: Math.round(audits['total-byte-weight']?.numericValue ?? 0),
      unusedJsBytes: Math.round(audits['unused-javascript']?.details?.overallSavingsBytes ?? 0),
      unusedCssBytes: Math.round(audits['unused-css-rules']?.details?.overallSavingsBytes ?? 0),
      domSize: audits['dom-size']?.numericValue ?? null,
    },
    lcpElement: lcpElem
      ? {
          snippet: lcpElem.node?.snippet ?? lcpElem.items?.[0]?.node?.snippet,
          selector: lcpElem.node?.selector ?? lcpElem.items?.[0]?.node?.selector,
        }
      : null,
    renderBlocking: (audits['render-blocking-insight']?.details?.items || audits['render-blocking-resources']?.details?.items || []).map((i) => ({
      url: i.url?.replace(/^http:\/\/127\.0\.0\.1:\d+/, ''),
      wastedMs: Math.round(i.wastedMs ?? 0),
      totalBytes: i.totalBytes,
    })),
    a11yFails,
  };
}

const serverHandle = await startDistServer(resolve('dist'));
const chrome = await chromeLauncher.launch({
  chromePath: CHROME_PATH,
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

const summary = {
  phase,
  testedAt: new Date().toISOString(),
  routes: {},
};

try {
  for (const formFactor of ['mobile', 'desktop']) {
    for (const route of ROUTES) {
      const runs = [];
      for (let i = 0; i < route.runs; i += 1) {
        const flags = {
          port: chrome.port,
          output: 'json',
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo', 'agentic-browsing'],
        };
        const config = formFactor === 'desktop'
          ? {
              extends: 'lighthouse:default',
              settings: {
                formFactor: 'desktop',
                screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
                throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 },
              },
            }
          : { extends: 'lighthouse:default' };

        const result = await lighthouse(`${serverHandle.baseUrl}${route.path}`, flags, config);
        runs.push(summarize(result.lhr));
      }

      const sorted = [...runs].sort((a, b) => a.metrics.lcpMs - b.metrics.lcpMs);
      const med = sorted[Math.floor(sorted.length / 2)];
      summary.routes[route.slug] ??= { path: route.path };
      summary.routes[route.slug][formFactor] = {
        runs: route.runs,
        medianScores: {
          performance: Math.round(median(runs.map((r) => r.scores.performance))),
          accessibility: Math.round(median(runs.map((r) => r.scores.accessibility))),
          bestPractices: Math.round(median(runs.map((r) => r.scores.bestPractices))),
          seo: Math.round(median(runs.map((r) => r.scores.seo))),
          agenticPassed: med.scores.agenticPassed,
          agenticApplicable: med.scores.agenticApplicable,
        },
        medianMetrics: {
          fcpMs: Math.round(median(runs.map((r) => r.metrics.fcpMs))),
          lcpMs: Math.round(median(runs.map((r) => r.metrics.lcpMs))),
          speedIndexMs: Math.round(median(runs.map((r) => r.metrics.speedIndexMs))),
          tbtMs: Math.round(median(runs.map((r) => r.metrics.tbtMs))),
          cls: Number(median(runs.map((r) => r.metrics.cls)).toFixed(4)),
          totalByteWeight: med.metrics.totalByteWeight,
          unusedJsBytes: med.metrics.unusedJsBytes,
          unusedCssBytes: med.metrics.unusedCssBytes,
        },
        lcpElement: med.lcpElement,
        renderBlocking: med.renderBlocking,
        a11yFails: med.a11yFails,
      };

      const d = summary.routes[route.slug][formFactor];
      console.log(
        `[${phase.toUpperCase()} ${formFactor.toUpperCase().padEnd(7)}] ${route.path.padEnd(12)} Perf=${d.medianScores.performance} A11y=${d.medianScores.accessibility} BP=${d.medianScores.bestPractices} SEO=${d.medianScores.seo} | FCP=${d.medianMetrics.fcpMs}ms LCP=${d.medianMetrics.lcpMs}ms SI=${d.medianMetrics.speedIndexMs}ms TBT=${d.medianMetrics.tbtMs}ms CLS=${d.medianMetrics.cls} Bytes=${Math.round(d.medianMetrics.totalByteWeight / 1024)}KB`,
      );
    }
  }

  await writeFile(join(reportsRoot, 'lighthouse-summary.json'), JSON.stringify(summary, null, 2));
} finally {
  await chrome.kill();
  await serverHandle.close();
}
