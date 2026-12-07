import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { startDistServer } from './static-server.mjs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

// Core routes get 3 median runs each (mobile + desktop); detail templates get 3 runs on mobile + desktop
const BENCHMARK_ROUTES = [
  { slug: 'home', path: '/', runs: 3 },
  { slug: 'work', path: '/work', runs: 3 },
  { slug: 'work-the-film-nepal', path: '/work/the-film-nepal', runs: 3 },
  { slug: 'services', path: '/services', runs: 3 },
  { slug: 'services-seo', path: '/services/seo', runs: 3 },
  { slug: 'about', path: '/about', runs: 3 },
  { slug: 'blogs', path: '/blogs', runs: 3 },
  { slug: 'blog-migration', path: '/blogs/website-migration-checklist', runs: 3 },
  { slug: 'contact', path: '/contact', runs: 3 },
  { slug: 'book-audit', path: '/book-audit', runs: 3 },
];

function median(values) {
  const valid = values.filter((v) => typeof v === 'number' && !Number.isNaN(v)).sort((a, b) => a - b);
  if (!valid.length) return null;
  const mid = Math.floor(valid.length / 2);
  return valid.length % 2 === 0 ? (valid[mid - 1] + valid[mid]) / 2 : valid[mid];
}

function summarizeRun(lhr) {
  const cats = lhr.categories;
  const audits = lhr.audits;
  const lcpElem = audits['largest-contentful-paint-element']?.details?.items?.[0];
  const lcpPhases = audits['lcp-breakdown-insight']?.details?.items?.[0] || null;

  // Agentic browsing breakdown
  const agenticCat = cats['agentic-browsing'];
  const agenticAudits = (agenticCat?.auditRefs || []).map((ref) => {
    const a = audits[ref.id];
    return {
      id: ref.id,
      title: a?.title,
      score: a?.score,
      scoreDisplayMode: a?.scoreDisplayMode,
      displayValue: a?.displayValue,
      explanation: a?.explanation,
      detailsSummary: a?.details?.items?.slice(0, 5) ?? null,
    };
  });

  // Failing / non-1 accessibility audits
  const a11yCat = cats.accessibility;
  const a11yFails = (a11yCat?.auditRefs || [])
    .map((ref) => audits[ref.id])
    .filter((a) => a && a.score !== null && a.score < 1)
    .map((a) => ({
      id: a.id,
      title: a.title,
      score: a.score,
      displayValue: a.displayValue,
      items: (a.details?.items || []).slice(0, 6).map((it) => ({
        snippet: it.node?.snippet,
        selector: it.node?.selector,
        explanation: it.node?.explanation,
      })),
    }));

  // Network waterfall summary
  const netItems = (audits['network-requests']?.details?.items || []).map((r) => ({
    url: r.url?.replace(/^http:\/\/127\.0\.0\.1:\d+/, ''),
    resourceType: r.resourceType,
    statusCode: r.statusCode,
    transferSize: r.transferSize,
    resourceSize: r.resourceSize,
    startTime: Math.round(r.networkRequestTime ?? r.startTime ?? 0),
    endTime: Math.round(r.networkEndTime ?? r.endTime ?? 0),
    priority: r.priority,
  }));

  const unusedJs = audits['unused-javascript']?.details?.overallSavingsBytes ?? 0;
  const unusedCss = audits['unused-css-rules']?.details?.overallSavingsBytes ?? 0;

  return {
    fetchTime: lhr.fetchTime,
    lighthouseVersion: lhr.lighthouseVersion,
    userAgent: lhr.userAgent,
    scores: {
      performance: cats.performance?.score != null ? Math.round(cats.performance.score * 100) : null,
      accessibility: cats.accessibility?.score != null ? Math.round(cats.accessibility.score * 100) : null,
      bestPractices: cats['best-practices']?.score != null ? Math.round(cats['best-practices'].score * 100) : null,
      seo: cats.seo?.score != null ? Math.round(cats.seo.score * 100) : null,
      agenticPassed: agenticAudits.filter((a) => a.score === 1).length,
      agenticApplicable: agenticAudits.filter((a) => a.score !== null).length,
      agenticTotal: agenticAudits.length,
    },
    metrics: {
      fcpMs: Math.round(audits['first-contentful-paint']?.numericValue ?? 0),
      lcpMs: Math.round(audits['largest-contentful-paint']?.numericValue ?? 0),
      speedIndexMs: Math.round(audits['speed-index']?.numericValue ?? 0),
      tbtMs: Math.round(audits['total-blocking-time']?.numericValue ?? 0),
      cls: Number((audits['cumulative-layout-shift']?.numericValue ?? 0).toFixed(4)),
      ttfbMs: Math.round(audits['server-response-time']?.numericValue ?? 0),
      domSize: audits['dom-size']?.numericValue ?? audits['dom-size-insight']?.numericValue ?? null,
      totalByteWeight: Math.round(audits['total-byte-weight']?.numericValue ?? 0),
      mainThreadMs: Math.round(audits['mainthread-work-breakdown']?.numericValue ?? 0),
      bootupMs: Math.round(audits['bootup-time']?.numericValue ?? 0),
      unusedJsBytes: unusedJs,
      unusedCssBytes: unusedCss,
      requestCount: netItems.length,
    },
    lcpElement: lcpElem
      ? {
          snippet: lcpElem.node?.snippet ?? lcpElem.items?.[0]?.node?.snippet,
          selector: lcpElem.node?.selector ?? lcpElem.items?.[0]?.node?.selector,
          nodeLabel: lcpElem.node?.nodeLabel ?? lcpElem.items?.[0]?.node?.nodeLabel,
        }
      : null,
    lcpPhases,
    renderBlocking: (audits['render-blocking-insight']?.details?.items || audits['render-blocking-resources']?.details?.items || []).map((i) => ({
      url: i.url?.replace(/^http:\/\/127\.0\.0\.1:\d+/, ''),
      wastedMs: i.wastedMs,
      totalBytes: i.totalBytes,
    })),
    a11yFails,
    agenticAudits,
    networkRequests: netItems,
  };
}

const serverHandle = await startDistServer(resolve('..', '..', 'dist'));
const chrome = await chromeLauncher.launch({
  chromePath: CHROME_PATH,
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

const summary = {
  environment: {
    baseUrl: serverHandle.baseUrl,
    chromePath: CHROME_PATH,
    testedAt: new Date().toISOString(),
    throttling: {
      mobile: 'Lighthouse simulated mobile (Moto G Power, 4x CPU slowdown, slow 4G 1.6 Mbps / 150ms RTT)',
      desktop: 'Lighthouse desktop preset (1350x940, 1x CPU, 10 Mbps / 40ms RTT)',
    },
  },
  routes: {},
};

try {
  for (const formFactor of ['mobile', 'desktop']) {
    for (const route of BENCHMARK_ROUTES) {
      const runSummaries = [];
      let medianRunFullLhr = null;
      const runLhrs = [];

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
        const s = summarizeRun(result.lhr);
        runSummaries.push(s);
        runLhrs.push(result.lhr);
      }

      // Pick median run by LCP
      const sortedIdx = runSummaries
        .map((r, idx) => ({ idx, lcp: r.metrics.lcpMs }))
        .sort((a, b) => a.lcp - b.lcp);
      const medIdx = sortedIdx[Math.floor(sortedIdx.length / 2)].idx;
      medianRunFullLhr = runLhrs[medIdx];
      const medSummary = runSummaries[medIdx];

      const key = `${route.slug}`;
      summary.routes[key] ??= { path: route.path, mobile: null, desktop: null };
      summary.routes[key][formFactor] = {
        runs: route.runs,
        medianScores: {
          performance: Math.round(median(runSummaries.map((r) => r.scores.performance))),
          accessibility: Math.round(median(runSummaries.map((r) => r.scores.accessibility))),
          bestPractices: Math.round(median(runSummaries.map((r) => r.scores.bestPractices))),
          seo: Math.round(median(runSummaries.map((r) => r.scores.seo))),
          agenticPassed: medSummary.scores.agenticPassed,
          agenticApplicable: medSummary.scores.agenticApplicable,
        },
        medianMetrics: {
          fcpMs: Math.round(median(runSummaries.map((r) => r.metrics.fcpMs))),
          lcpMs: Math.round(median(runSummaries.map((r) => r.metrics.lcpMs))),
          speedIndexMs: Math.round(median(runSummaries.map((r) => r.metrics.speedIndexMs))),
          tbtMs: Math.round(median(runSummaries.map((r) => r.metrics.tbtMs))),
          cls: Number(median(runSummaries.map((r) => r.metrics.cls)).toFixed(4)),
          ttfbMs: Math.round(median(runSummaries.map((r) => r.metrics.ttfbMs))),
          totalByteWeight: medSummary.metrics.totalByteWeight,
          requestCount: medSummary.metrics.requestCount,
          mainThreadMs: Math.round(median(runSummaries.map((r) => r.metrics.mainThreadMs))),
          unusedJsBytes: medSummary.metrics.unusedJsBytes,
          unusedCssBytes: medSummary.metrics.unusedCssBytes,
        },
        allRunsLcpMs: runSummaries.map((r) => r.metrics.lcpMs),
        allRunsPerf: runSummaries.map((r) => r.scores.performance),
        lcpElement: medSummary.lcpElement,
        renderBlocking: medSummary.renderBlocking,
        a11yFails: medSummary.a11yFails,
        agenticAudits: medSummary.agenticAudits,
      };

      // Save full median Lighthouse JSON and waterfall
      await writeFile(
        resolve('..', 'reports', 'lighthouse', `${route.slug}-${formFactor}.json`),
        JSON.stringify(medianRunFullLhr, null, 2),
      );
      await writeFile(
        resolve('..', 'reports', 'network-waterfalls', `${route.slug}-${formFactor}.json`),
        JSON.stringify(medSummary.networkRequests, null, 2),
      );

      console.log(
        `[${formFactor.toUpperCase().padEnd(7)}] ${route.path.padEnd(36)} Perf=${summary.routes[key][formFactor].medianScores.performance} A11y=${summary.routes[key][formFactor].medianScores.accessibility} BP=${summary.routes[key][formFactor].medianScores.bestPractices} SEO=${summary.routes[key][formFactor].medianScores.seo} Agentic=${medSummary.scores.agenticPassed}/${medSummary.scores.agenticApplicable} | FCP=${summary.routes[key][formFactor].medianMetrics.fcpMs}ms LCP=${summary.routes[key][formFactor].medianMetrics.lcpMs}ms SI=${summary.routes[key][formFactor].medianMetrics.speedIndexMs}ms TBT=${summary.routes[key][formFactor].medianMetrics.tbtMs}ms CLS=${summary.routes[key][formFactor].medianMetrics.cls}`,
      );
    }
  }

  await writeFile(resolve('..', 'reports', 'lighthouse', 'summary.json'), JSON.stringify(summary, null, 2));
  console.log('\nSaved audit/reports/lighthouse/summary.json');
} finally {
  await chrome.kill();
  await serverHandle.close();
}
