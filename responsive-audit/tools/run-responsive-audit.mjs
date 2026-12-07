import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { startDistServer } from '../../audit/tools/static-server.mjs';

const require = createRequire(resolve('audit', 'tools', 'package.json'));
const { chromium } = require('playwright-core');
const axeSource = require('node:fs').readFileSync(
  require.resolve('axe-core/axe.min.js'),
  'utf8',
);

const phaseArgIdx = process.argv.indexOf('--phase');
const phase = phaseArgIdx >= 0 ? process.argv[phaseArgIdx + 1] : 'before';
if (!['before', 'after'].includes(phase)) {
  throw new Error('Usage: node run-responsive-audit.mjs --phase before|after');
}

const rootOut = resolve('responsive-audit');
const shotsRoot = join(rootOut, 'screenshots', phase);
const reportsRoot = join(rootOut, 'reports', phase);
await mkdir(shotsRoot, { recursive: true });
await mkdir(reportsRoot, { recursive: true });

const VIEWPORTS = [
  // Mobile portrait
  { name: '320x568', width: 320, height: 568, group: 'mobile', hasTouch: true, isMobile: true, screenshot: true },
  { name: '360x800', width: 360, height: 800, group: 'mobile', hasTouch: true, isMobile: true, screenshot: true },
  { name: '375x812', width: 375, height: 812, group: 'mobile', hasTouch: true, isMobile: true, screenshot: false },
  { name: '390x844', width: 390, height: 844, group: 'mobile', hasTouch: true, isMobile: true, screenshot: true },
  { name: '393x852', width: 393, height: 852, group: 'mobile', hasTouch: true, isMobile: true, screenshot: false },
  { name: '414x896', width: 414, height: 896, group: 'mobile', hasTouch: true, isMobile: true, screenshot: false },
  { name: '430x932', width: 430, height: 932, group: 'mobile', hasTouch: true, isMobile: true, screenshot: true },
  // Mobile landscape
  { name: '844x390-landscape', width: 844, height: 390, group: 'landscape', hasTouch: true, isMobile: true, screenshot: true },
  // Tablet
  { name: '768x1024', width: 768, height: 1024, group: 'tablet', hasTouch: true, isMobile: false, screenshot: true },
  { name: '820x1180', width: 820, height: 1180, group: 'tablet', hasTouch: true, isMobile: false, screenshot: false },
  { name: '1024x1366', width: 1024, height: 1366, group: 'tablet', hasTouch: true, isMobile: false, screenshot: true },
  // Desktop regression
  { name: '1280x800', width: 1280, height: 800, group: 'desktop', hasTouch: false, isMobile: false, screenshot: false },
  { name: '1440x900', width: 1440, height: 900, group: 'desktop', hasTouch: false, isMobile: false, screenshot: true },
  { name: '1920x1080', width: 1920, height: 1080, group: 'desktop', hasTouch: false, isMobile: false, screenshot: false },
];

const CORE_ROUTES = [
  { slug: 'home', path: '/' },
  { slug: 'work', path: '/work' },
  { slug: 'work-detail', path: '/work/the-film-nepal' },
  { slug: 'services', path: '/services' },
  { slug: 'service-detail', path: '/services/seo' },
  { slug: 'about', path: '/about' },
  { slug: 'blogs', path: '/blogs' },
  { slug: 'blog-post', path: '/blogs/website-migration-checklist' },
  { slug: 'contact', path: '/contact' },
  { slug: 'book-audit', path: '/book-audit' },
  { slug: 'not-found', path: '/does-not-exist' },
];

const KEY_SCREENSHOT_ROUTES = new Set(['home', 'work', 'services', 'about', 'blogs', 'blog-post', 'contact', 'work-detail', 'service-detail']);
const AXE_ROUTES = ['home', 'work', 'services', 'about', 'blogs', 'contact'];

const server = await startDistServer(resolve('dist'));
const browser = await chromium.launch({ channel: 'chrome', headless: true });

const report = {
  phase,
  testedAt: new Date().toISOString(),
  viewportsTested: VIEWPORTS.map((v) => v.name),
  routesTested: CORE_ROUTES.map((r) => r.path),
  matrix: [],
  interactions: {},
  axeMobile: {},
  summary: {
    totalChecks: 0,
    overflowCount: 0,
    clippedCount: 0,
    iosZoomInputsCount: 0,
    smallTouchTargetTotal: 0,
    consoleErrorCount: 0,
    axeViolationsTotal: 0,
  },
};

try {
  // 1. Viewport × Route geometry, touch targets, iOS zoom, overflow, screenshots
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: vp.hasTouch,
      isMobile: vp.isMobile,
      deviceScaleFactor: vp.isMobile ? 2 : 1,
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));

    // Run full route list on primary representative viewports; core 6 on secondary viewports
    const routeList = ['320x568', '360x800', '390x844', '768x1024', '1440x900'].includes(vp.name)
      ? CORE_ROUTES
      : CORE_ROUTES.slice(0, 6);

    for (const route of routeList) {
      consoleErrors.length = 0;
      await page.goto(`${server.baseUrl}${route.path}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);

      const metrics = await page.evaluate(() => {
        const innerW = window.innerWidth;
        const innerH = window.innerHeight;
        const scrollW = document.documentElement.scrollWidth;
        const scrollH = document.documentElement.scrollHeight;
        const overflow = scrollW > innerW + 1;

        // Check clipped interactive elements
        const interactives = Array.from(
          document.querySelectorAll('a, button, input, select, textarea, summary'),
        ).filter((el) => {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });

        const clipped = [];
        const smallTouch = [];
        for (const el of interactives) {
          const r = el.getBoundingClientRect();
          if (el.closest('.editorial-skip')) continue;
          if (r.right > innerW + 2 || r.left < -2) {
            clipped.push({
              tag: el.tagName,
              text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40),
              left: Math.round(r.left),
              right: Math.round(r.right),
            });
          }
          if (r.height < 40 || r.width < 40) {
            smallTouch.push({
              tag: el.tagName,
              cls: (el.className || '').toString().slice(0, 40),
              text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 35),
              w: Math.round(r.width),
              h: Math.round(r.height),
            });
          }
        }

        // Check iOS Safari auto-zoom risk (form controls with font-size < 16px)
        const iosZoomRisk = Array.from(document.querySelectorAll('input, select, textarea'))
          .filter((el) => getComputedStyle(el).display !== 'none')
          .map((el) => ({
            name: el.getAttribute('name') || el.id || el.tagName,
            fontSize: parseFloat(getComputedStyle(el).fontSize),
          }))
          .filter((item) => item.fontSize < 16);

        // Header height
        const header = document.querySelector('header');
        const headerHeight = header ? Math.round(header.getBoundingClientRect().height) : 0;

        // Check skip link visibility when not focused
        const skip = document.querySelector('.editorial-skip');
        const skipRect = skip ? skip.getBoundingClientRect() : null;
        const skipPeeking = skipRect ? skipRect.bottom > 1 : false;

        return {
          innerW,
          innerH,
          scrollW,
          scrollH,
          overflow,
          headerHeight,
          skipPeeking,
          clippedCount: clipped.length,
          clippedSample: clipped.slice(0, 5),
          smallTouchCount: smallTouch.length,
          smallTouchSample: smallTouch.slice(0, 8),
          iosZoomRisk,
        };
      });

      report.summary.totalChecks += 1;
      if (metrics.overflow) report.summary.overflowCount += 1;
      report.summary.clippedCount += metrics.clippedCount;
      report.summary.iosZoomInputsCount += metrics.iosZoomRisk.length;
      if (vp.hasTouch) report.summary.smallTouchTargetTotal += metrics.smallTouchCount;
      report.summary.consoleErrorCount += consoleErrors.length;

      report.matrix.push({
        viewport: vp.name,
        group: vp.group,
        route: route.path,
        slug: route.slug,
        ...metrics,
        consoleErrors: [...consoleErrors],
      });

      // Capture above-the-fold screenshot for key viewports/routes
      if (vp.screenshot && KEY_SCREENSHOT_ROUTES.has(route.slug)) {
        const dir = join(shotsRoot, route.slug);
        await mkdir(dir, { recursive: true });
        await page.screenshot({ path: join(dir, `${vp.name}-fold.png`) });
        // Full-page screenshot on primary mobile (390x844, 320x568), tablet (768x1024), desktop (1440x900)
        if (['320x568', '390x844', '768x1024', '1440x900'].includes(vp.name) && ['home', 'work', 'services', 'about', 'blogs', 'contact'].includes(route.slug)) {
          await page.screenshot({ path: join(dir, `${vp.name}-full.png`), fullPage: true });
        }
      }
    }

    await context.close();
  }

  // 2. Mobile Interactive & Section Checks + axe-core at 390x844
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  const mPage = await mobileCtx.newPage();

  // 2a. Mobile Nav drawer behavior & scroll lock
  await mPage.goto(`${server.baseUrl}/`, { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(250);
  const menuBtn = mPage.locator('.editorial-menu-button');
  await menuBtn.click();
  await mPage.waitForTimeout(300);
  const navOpenState = await mPage.evaluate(() => ({
    navOpen: document.querySelector('#site-navigation')?.getAttribute('data-open'),
    bodyOverflow: getComputedStyle(document.body).overflow,
    htmlOverflow: getComputedStyle(document.documentElement).overflow,
    hasBackdrop: Boolean(document.querySelector('.editorial-nav-backdrop')),
  }));
  const navDir = join(shotsRoot, 'sections');
  await mkdir(navDir, { recursive: true });
  await mPage.screenshot({ path: join(navDir, 'mobile-390-nav-open.png') });
  await mPage.keyboard.press('Escape');
  await mPage.waitForTimeout(200);
  const navClosedAfterEsc = await mPage.locator('#site-navigation').getAttribute('data-open');
  report.interactions.mobileNav = { ...navOpenState, navClosedAfterEsc };

  // 2b. Home sections at 390x844: Trust, Expertise, Selected Work, Summit, Brands, FAQ, Dark CTA
  for (const [secName, selector] of [
    ['trust', '.expertise-trust'],
    ['expertise', '#expertise'],
    ['selected-work', '#work'],
    ['brands', '#brands'],
    ['faq', '#faq'],
    ['cta', '#contact'],
  ]) {
    const loc = mPage.locator(selector).first();
    if (await loc.count()) {
      await loc.scrollIntoViewIfNeeded();
      await mPage.waitForTimeout(350);
      await mPage.screenshot({ path: join(navDir, `home-390-${secName}.png`) });
    }
  }

  // 2c. Summit scroll on 390x844 and 320x568
  await mPage.locator('#everest').scrollIntoViewIfNeeded();
  await mPage.waitForTimeout(700);
  const summitGeom = await mPage.evaluate(() => {
    const el = document.getElementById('everest');
    const r = el.getBoundingClientRect();
    return { docTop: Math.round(r.top + window.scrollY), height: Math.round(r.height), enhanced: el.dataset.enhanced };
  });
  await mPage.evaluate((y) => window.scrollTo(0, y), summitGeom.docTop - 65 + Math.round((summitGeom.height - 779) * 0.52));
  await mPage.waitForTimeout(600);
  const summitMidStage = await mPage.locator('.summit-stage-list button[aria-pressed="true"]').textContent();
  await mPage.screenshot({ path: join(navDir, 'home-390-summit-mid.png') });
  report.interactions.summitMobile390 = { ...summitGeom, midStage: summitMidStage?.trim() };

  // 2d. Contact ?service prefill check
  await mPage.goto(`${server.baseUrl}/contact?service=${encodeURIComponent('Search Engine Optimisation (SEO)')}`, { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(250);
  const prefilledVal = await mPage.locator('#contact-service').inputValue();
  report.interactions.contactServicePrefill = { expected: 'Search Engine Optimisation (SEO)', actual: prefilledVal, passed: prefilledVal === 'Search Engine Optimisation (SEO)' };

  // 2e. axe-core mobile audit across 6 core routes
  for (const slug of AXE_ROUTES) {
    const route = CORE_ROUTES.find((r) => r.slug === slug);
    await mPage.goto(`${server.baseUrl}${route.path}`, { waitUntil: 'networkidle' });
    await mPage.waitForTimeout(300);
    await mPage.addScriptTag({ content: axeSource });
    const axeRes = await mPage.evaluate(async () => {
      const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
      return res.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.length,
        samples: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
      }));
    });
    report.axeMobile[slug] = axeRes;
    report.summary.axeViolationsTotal += axeRes.length;
  }

  await mobileCtx.close();
  await writeFile(join(reportsRoot, 'responsive-qa.json'), JSON.stringify(report, null, 2));

  console.log(`\n[${phase.toUpperCase()}] Responsive QA complete:`);
  console.log(JSON.stringify(report.summary, null, 2));
  console.log('Interactions:', JSON.stringify(report.interactions, null, 2));
  console.log('Axe Mobile Violations:', JSON.stringify(report.axeMobile, null, 2));
} finally {
  await browser.close();
  await server.close();
}
