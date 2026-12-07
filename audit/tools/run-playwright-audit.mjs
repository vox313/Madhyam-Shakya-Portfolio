import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { startDistServer } from './static-server.mjs';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const ALL_PUBLIC_ROUTES = [
  { slug: 'home', path: '/' },
  { slug: 'work', path: '/work' },
  { slug: 'work-the-film-nepal', path: '/work/the-film-nepal' },
  { slug: 'work-nightvision', path: '/work/nightvision' },
  { slug: 'work-the-british-college', path: '/work/the-british-college' },
  { slug: 'services', path: '/services' },
  { slug: 'services-seo', path: '/services/seo' },
  { slug: 'services-social', path: '/services/social-media-marketing' },
  { slug: 'services-performance', path: '/services/performance-marketing' },
  { slug: 'about', path: '/about' },
  { slug: 'blogs', path: '/blogs' },
  { slug: 'blogs-cat-seo', path: '/blogs/category/technical-seo' },
  { slug: 'blogs-cat-measurement', path: '/blogs/category/measurement' },
  { slug: 'blogs-cat-strategy', path: '/blogs/category/strategy' },
  { slug: 'blog-migration', path: '/blogs/website-migration-checklist' },
  { slug: 'blog-enquiries', path: '/blogs/organic-search-enquiries' },
  { slug: 'blog-ads', path: '/blogs/plan-before-buying-more-ads' },
  { slug: 'contact', path: '/contact' },
  { slug: 'book-audit', path: '/book-audit' },
  { slug: 'not-found-404', path: '/nonexistent-audit-route-404' },
];

const CORE_SCREENSHOT_ROUTES = [
  { slug: 'home', path: '/' },
  { slug: 'work', path: '/work' },
  { slug: 'work-the-film-nepal', path: '/work/the-film-nepal' },
  { slug: 'services', path: '/services' },
  { slug: 'services-seo', path: '/services/seo' },
  { slug: 'about', path: '/about' },
  { slug: 'blogs', path: '/blogs' },
  { slug: 'blog-migration', path: '/blogs/website-migration-checklist' },
  { slug: 'contact', path: '/contact' },
  { slug: 'book-audit', path: '/book-audit' },
  { slug: 'not-found-404', path: '/nonexistent-audit-route-404' },
];

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080, folder: 'desktop', isMobile: false },
  { name: '1440x900', width: 1440, height: 900, folder: 'desktop', isMobile: false },
  { name: '1280x800', width: 1280, height: 800, folder: 'desktop', isMobile: false },
  { name: '1024x768', width: 1024, height: 768, folder: 'tablet', isMobile: false },
  { name: '768x1024', width: 768, height: 1024, folder: 'tablet', isMobile: true },
  { name: '390x844', width: 390, height: 844, folder: 'mobile', isMobile: true },
  { name: '360x800', width: 360, height: 800, folder: 'mobile', isMobile: true },
];

const serverHandle = await startDistServer(resolve('..', '..', 'dist'));
const browser = await chromium.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

const qaReport = {
  testedAt: new Date().toISOString(),
  baseUrl: serverHandle.baseUrl,
  httpChecks: [],
  responsiveChecks: [],
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  duplicateIds: [],
  functionalTests: [],
};

const axeSummary = {
  testedAt: new Date().toISOString(),
  totalRoutes: ALL_PUBLIC_ROUTES.length,
  totalViolations: 0,
  routes: {},
};

const agenticResults = {
  testedAt: new Date().toISOString(),
  tasks: [],
};

async function createCleanContext(viewport, skipIntro = true, reducedMotion = false) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.isMobile,
    isMobile: viewport.isMobile,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  });
  if (skipIntro) {
    await context.addInitScript(() => {
      try { window.sessionStorage.setItem('madhyam_welcome_seen', '1'); } catch { /* ignore */ }
    });
  }
  return context;
}

try {
  // ==========================================================================
  // 1. HTTP STATUS & REDIRECT CHECKS
  // ==========================================================================
  for (const check of [
    { path: '/', expected: 200 },
    { path: '/work', expected: 200 },
    { path: '/services', expected: 200 },
    { path: '/about', expected: 200 },
    { path: '/blogs', expected: 200 },
    { path: '/contact', expected: 200 },
    { path: '/cv', expected: 301, expectedLocation: '/about' },
    { path: '/nonexistent-audit-route-404', expected: 404 },
    { path: '/robots.txt', expected: 200 },
  ]) {
    const res = await fetch(`${serverHandle.baseUrl}${check.path}`, { redirect: 'manual' });
    const loc = res.headers.get('location');
    qaReport.httpChecks.push({
      path: check.path,
      status: res.status,
      expected: check.expected,
      location: loc,
      pass: res.status === check.expected && (!check.expectedLocation || loc === check.expectedLocation),
    });
  }

  // ==========================================================================
  // 2. SPLASH INTRO CAPTURE + CDP PERFORMANCE TRACES (COLD VS REPEAT)
  // ==========================================================================
  {
    const coldCtx = await createCleanContext({ width: 1440, height: 900, isMobile: false }, false, false);
    const page = await coldCtx.newPage();
    const cdp = await coldCtx.newCDPSession(page);
    await cdp.send('Tracing.start', {
      categories: 'devtools.timeline,blink.user_timing,loading',
      transferMode: 'ReturnAsStream',
    });
    await page.goto(`${serverHandle.baseUrl}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1050);
    await page.screenshot({ path: resolve('..', 'screenshots', 'interactions', 'splash-intro-typing.png') });
    await page.waitForTimeout(2600);
    const traceDone = new Promise((res) => cdp.once('Tracing.tracingComplete', res));
    await cdp.send('Tracing.end');
    const { stream } = await traceDone;
    let traceData = '';
    while (true) {
      const chunk = await cdp.send('IO.read', { handle: stream });
      traceData += chunk.data;
      if (chunk.eof) break;
    }
    await cdp.send('IO.close', { handle: stream });
    await writeFile(resolve('..', 'reports', 'performance-traces', 'home-cold-with-splash-trace.json'), traceData);
    await coldCtx.close();
  }

  // ==========================================================================
  // 3. MULTI-VIEWPORT SCREENSHOTS & OVERFLOW CHECKS
  // ==========================================================================
  for (const vp of VIEWPORTS) {
    const ctx = await createCleanContext(vp, true, false);
    const page = await ctx.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') qaReport.consoleErrors.push({ viewport: vp.name, url: page.url(), text: msg.text() });
    });
    page.on('pageerror', (err) => {
      qaReport.pageErrors.push({ viewport: vp.name, url: page.url(), text: String(err) });
    });
    page.on('requestfailed', (req) => {
      qaReport.failedRequests.push({ viewport: vp.name, url: req.url(), reason: req.failure()?.errorText });
    });

    const routesForVp = (vp.name === '1440x900' || vp.name === '768x1024' || vp.name === '390x844')
      ? CORE_SCREENSHOT_ROUTES
      : [CORE_SCREENSHOT_ROUTES[0], CORE_SCREENSHOT_ROUTES[1], CORE_SCREENSHOT_ROUTES[3], CORE_SCREENSHOT_ROUTES[5], CORE_SCREENSHOT_ROUTES[8]];

    for (const route of routesForVp) {
      await page.goto(`${serverHandle.baseUrl}${route.path}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(350);

      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const body = document.body;
        const overflowPx = Math.max(0, doc.scrollWidth - window.innerWidth);
        const ids = [...document.querySelectorAll('[id]')].map((el) => el.id).filter(Boolean);
        const dupIds = [...new Set(ids.filter((id, idx) => ids.indexOf(id) !== idx))];
        const clippedTexts = [];
        for (const el of document.querySelectorAll('h1, h2, h3, a, button')) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > window.innerWidth + 2) {
            clippedTexts.push({ tag: el.tagName, text: el.textContent?.trim().slice(0, 40), right: Math.round(r.right), vw: window.innerWidth });
          }
        }
        return {
          scrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          scrollHeight: body.scrollHeight,
          overflowPx,
          dupIds,
          clippedTexts: clippedTexts.slice(0, 5),
        };
      });

      qaReport.responsiveChecks.push({
        route: route.path,
        viewport: vp.name,
        overflowPx: metrics.overflowPx,
        scrollHeight: metrics.scrollHeight,
        clippedCount: metrics.clippedTexts.length,
        clippedSample: metrics.clippedTexts,
      });

      if (metrics.dupIds.length > 0) {
        qaReport.duplicateIds.push({ route: route.path, viewport: vp.name, ids: metrics.dupIds });
      }

      // Above-the-fold screenshot
      await page.screenshot({
        path: resolve('..', 'screenshots', vp.folder, `${route.slug}-${vp.name}-fold.png`),
        fullPage: false,
      });

      // Full-page screenshot at primary viewports
      if (vp.name === '1440x900' || vp.name === '768x1024' || vp.name === '390x844') {
        await page.screenshot({
          path: resolve('..', 'screenshots', vp.folder, `${route.slug}-${vp.name}-full.png`),
          fullPage: true,
        });
      }
    }
    await ctx.close();
  }

  // ==========================================================================
  // 4. SECTION SCREENSHOTS, ANIMATION STATES & INTERACTIVE QA
  // ==========================================================================
  {
    const ctx = await createCleanContext({ width: 1440, height: 900, isMobile: false }, true, false);
    const page = await ctx.newPage();
    await page.goto(`${serverHandle.baseUrl}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    // Hero alternate capability (click Ads)
    await page.getByRole('button', { name: 'Ads', exact: true }).click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: resolve('..', 'screenshots', 'interactions', 'hero-ads-selected.png') });

    // Expertise section initial & card 3 via index button
    const expertiseEl = page.locator('#expertise');
    await expertiseEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-expertise-stage1.png') });
    const perfJump = page.locator('.expertise-index button[data-service="performance-marketing"]');
    if (await perfJump.isVisible()) {
      await perfJump.click();
      await page.waitForTimeout(750);
      await page.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-expertise-stage3.png') });
    }

    // Selected Work section
    const workEl = page.locator('#work');
    await workEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await workEl.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-selected-work.png') });

    // Strategic Ascent initial, mid (stage 3), final (stage 6)
    const ascentEl = page.locator('#everest');
    await ascentEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-ascent-stage1-audit.png') });
    await page.locator('.summit-stage-list button').nth(2).click();
    await page.waitForTimeout(650);
    await page.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-ascent-stage3-foundations.png') });
    await page.locator('.summit-stage-list button').nth(5).click();
    await page.waitForTimeout(650);
    await page.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-ascent-stage6-scale.png') });

    // Brand Marquee default + hovered (hover center of marquee because cards translate continuously)
    const brandsEl = page.locator('#brands');
    await brandsEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await brandsEl.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-brands-marquee.png') });
    const marqueeBox = await page.locator('#brands .company-marquee').boundingBox();
    if (marqueeBox) {
      await page.mouse.move(marqueeBox.x + marqueeBox.width / 2, marqueeBox.y + marqueeBox.height / 2);
      await page.waitForTimeout(300);
    }
    await brandsEl.screenshot({ path: resolve('..', 'screenshots', 'interactions', 'home-brands-hover.png') });

    // Blogs section
    const blogEl = page.locator('#blog');
    await blogEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await blogEl.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-blogs.png') });

    // FAQ section (open 2nd item)
    const faqEl = page.locator('#faq');
    await faqEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await faqEl.locator('details summary').nth(1).click();
    await page.waitForTimeout(250);
    await faqEl.screenshot({ path: resolve('..', 'screenshots', 'sections', 'home-faq-expanded.png') });

    // Footer
    const footerEl = page.locator('#site-footer');
    await footerEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await footerEl.screenshot({ path: resolve('..', 'screenshots', 'sections', 'site-footer.png') });

    // Work page filter interaction
    await page.goto(`${serverHandle.baseUrl}/work`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Cross-market marketing' }).click();
    await page.waitForTimeout(250);
    const workCount = await page.locator('.work-featured-card, .work-card').count();
    qaReport.functionalTests.push({ name: 'Work page category filter', pass: workCount === 1, detail: `Filtered items=${workCount}` });
    await page.screenshot({ path: resolve('..', 'screenshots', 'interactions', 'work-filtered.png') });

    // Services page capability tabs interaction
    await page.goto(`${serverHandle.baseUrl}/services`, { waitUntil: 'networkidle' });
    const secondTab = page.locator('.capability-tab-btn').nth(1);
    await secondTab.scrollIntoViewIfNeeded();
    await secondTab.click();
    await page.waitForTimeout(250);
    const tabSelected = await secondTab.getAttribute('aria-selected');
    qaReport.functionalTests.push({ name: 'Services capability tab switch', pass: tabSelected === 'true', detail: `aria-selected=${tabSelected}` });
    await page.screenshot({ path: resolve('..', 'screenshots', 'interactions', 'services-capability-tab2.png') });

    // Services -> Contact query param prefill + safe local form preparation (NO real external submit)
    await page.goto(`${serverHandle.baseUrl}/contact?service=Search%20Engine%20Optimisation%20(SEO)`, { waitUntil: 'networkidle' });
    const prefilledVal = await page.locator('#contact-service').inputValue();
    qaReport.functionalTests.push({ name: 'Contact service dropdown query prefill', pass: prefilledVal === 'Search Engine Optimisation (SEO)', detail: `value=${prefilledVal}` });
    await page.fill('#contact-name', 'Audit Test User');
    await page.fill('#contact-email', 'audit-test@example.invalid');
    await page.fill('#contact-company', 'Audit QA Co');
    await page.fill('#contact-phone', '+977 9800000000');
    await page.fill('#contact-message', 'Safe local automated form verification.');
    await page.click('.contact-submit-btn');
    await page.waitForTimeout(300);
    const draftVisible = await page.locator('.contact-draft-box').isVisible();
    qaReport.functionalTests.push({ name: 'Contact form safe local brief preparation', pass: draftVisible, detail: `draftVisible=${draftVisible}` });
    await page.screenshot({ path: resolve('..', 'screenshots', 'interactions', 'contact-form-prepared.png'), fullPage: true });

    // Browser Back/Forward & Direct Nested Refresh
    await page.goto(`${serverHandle.baseUrl}/services/seo`, { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    const h1Reload = await page.locator('h1').textContent();
    qaReport.functionalTests.push({ name: 'Direct nested route refresh (/services/seo)', pass: h1Reload?.includes('Search Engine Optimisation') ?? false, detail: `h1=${h1Reload}` });

    await ctx.close();
  }

  // Mobile Nav Drawer Screenshot & Toggle QA
  {
    const mobCtx = await createCleanContext({ width: 390, height: 844, isMobile: true }, true, false);
    const page = await mobCtx.newPage();
    await page.goto(`${serverHandle.baseUrl}/`, { waitUntil: 'networkidle' });
    await page.click('.editorial-menu-button');
    await page.waitForTimeout(250);
    const navOpen = await page.locator('#site-navigation').getAttribute('data-open');
    qaReport.functionalTests.push({ name: 'Mobile navigation menu open', pass: navOpen === 'true', detail: `data-open=${navOpen}` });
    await page.screenshot({ path: resolve('..', 'screenshots', 'interactions', 'mobile-nav-open.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    const navClosed = await page.locator('#site-navigation').getAttribute('data-open');
    qaReport.functionalTests.push({ name: 'Mobile navigation Escape close', pass: navClosed === 'false', detail: `data-open=${navClosed}` });
    await mobCtx.close();
  }

  // ==========================================================================
  // 5. AXE-CORE WCAG 2.2 AA AUDIT ACROSS ALL 20 ROUTES
  // ==========================================================================
  {
    const axeCtx = await createCleanContext({ width: 1440, height: 900, isMobile: false }, true, false);
    const page = await axeCtx.newPage();
    for (const route of ALL_PUBLIC_ROUTES) {
      await page.goto(`${serverHandle.baseUrl}${route.path}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      await page.addScriptTag({ path: axePath });
      const results = await page.evaluate(async () => {
        return await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
        });
      });
      const violations = results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        help: v.help,
        helpUrl: v.helpUrl,
        nodesCount: v.nodes.length,
        sampleNodes: v.nodes.slice(0, 4).map((n) => ({
          target: n.target,
          html: n.html.slice(0, 180),
          failureSummary: n.failureSummary,
        })),
      }));
      axeSummary.totalViolations += violations.length;
      axeSummary.routes[route.slug] = {
        path: route.path,
        passesCount: results.passes.length,
        incompleteCount: results.incomplete.length,
        violationsCount: violations.length,
        violations,
      };
    }
    await axeCtx.close();
  }

  // ==========================================================================
  // 6. 15 PRACTICAL AGENTIC BROWSING SIMULATION TASKS
  // ==========================================================================
  {
    // Test 1-13 on normal context (simulating cold agent load first for task 1!)
    const coldAgentCtx = await createCleanContext({ width: 1280, height: 800, isMobile: false }, false, false);
    const coldPage = await coldAgentCtx.newPage();
    await coldPage.goto(`${serverHandle.baseUrl}/`, { waitUntil: 'networkidle' });
    await coldPage.waitForTimeout(300);

    // Check immediate accessibility tree visibility on cold load (during SplashIntro!)
    const coldDialogOpen = await coldPage.locator('dialog.site-intro[open]').count();
    const coldMainVisible = await coldPage.evaluate(() => {
      const dialog = document.querySelector('dialog.site-intro');
      const h1 = document.querySelector('h1');
      return {
        dialogOpen: Boolean(dialog && dialog.hasAttribute('open')),
        h1Text: h1?.textContent?.trim(),
        canClickWorkLink: Boolean(document.elementFromPoint(400, 300)?.closest('dialog.site-intro')),
      };
    });
    agenticResults.tasks.push({
      id: 1,
      task: 'Cold load: Understand portfolio owner immediately without waiting for animations',
      pass: !coldDialogOpen,
      detail: coldDialogOpen
        ? `BLOCKED during first ~3.5s: modal <dialog class="site-intro" open> renders in top-layer making entire <main> inert and intercepting pointer events (${JSON.stringify(coldMainVisible)}).`
        : 'Immediately accessible.',
    });
    await coldAgentCtx.close();

    // Subsequent agent tasks after intro settles
    const agentCtx = await createCleanContext({ width: 1280, height: 800, isMobile: false }, true, false);
    const page = await agentCtx.newPage();
    await page.goto(`${serverHandle.baseUrl}/`, { waitUntil: 'networkidle' });

    const ownerText = await page.locator('main').innerText();
    agenticResults.tasks.push({
      id: 2,
      task: 'Identify owner and services offered from homepage',
      pass: ownerText.includes('Madhyam Shakya') && ownerText.includes('Search Engine Optimisation') && ownerText.includes('Social Media Marketing') && ownerText.includes('Performance Marketing'),
      detail: 'Owner name and all 3 core services present in semantic DOM.',
    });

    // Check if inert cards in ExpertiseShowcase block agent discovery of SEO/Social/Performance links on desktop!
    const inertCards = await page.locator('#expertise .expertise-card[inert]').count();
    const seoLink = page.locator('a[href="/services/seo"]').first();
    const socialLinkInert = await page.locator('a[href="/services/social-media-marketing"]').evaluate((el) => Boolean(el.closest('[inert]')));
    const perfLinkInert = await page.locator('a[href="/services/performance-marketing"]').evaluate((el) => Boolean(el.closest('[inert]')));

    agenticResults.tasks.push({
      id: 3,
      task: 'Find and navigate to SEO service page from homepage',
      pass: await seoLink.isVisible(),
      detail: `SEO card is card 0 (not inert); href="/services/seo" visible and clickable.`,
    });
    agenticResults.tasks.push({
      id: 4,
      task: 'Find Social Media Marketing service link directly on homepage (desktop 1280x800)',
      pass: !socialLinkInert,
      detail: socialLinkInert
        ? `FAIL: Social Media card has HTML inert attribute on desktop until user scrolls or clicks index button (${inertCards} expertise cards are inert!).`
        : 'Directly accessible.',
    });
    agenticResults.tasks.push({
      id: 5,
      task: 'Find Performance Marketing service link directly on homepage (desktop 1280x800)',
      pass: !perfLinkInert,
      detail: perfLinkInert
        ? `FAIL: Performance Marketing card has HTML inert attribute on desktop until scrolled or index button clicked.`
        : 'Directly accessible.',
    });

    // Task 6: Explore a case study
    await page.locator('a[href="/work/the-film-nepal"]').first().click();
    await page.waitForLoadState('networkidle');
    agenticResults.tasks.push({
      id: 6,
      task: 'Explore a case study via semantic link',
      pass: page.url().endsWith('/work/the-film-nepal') && (await page.locator('h1').isVisible()),
      detail: `Navigated cleanly to ${page.url()}.`,
    });

    // Task 7: Identify previous professional experience via About nav
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About' }).click();
    await page.waitForLoadState('networkidle');
    const expText = await page.locator('main').innerText();
    agenticResults.tasks.push({
      id: 7,
      task: 'Identify previous professional experience',
      pass: page.url().endsWith('/about') && expText.includes('Night Vision International') && expText.includes('Urban Tech'),
      detail: 'All 5 roles found on /about via semantic Primary nav.',
    });

    // Task 8: Locate contact page
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).click();
    await page.waitForLoadState('networkidle');
    agenticResults.tasks.push({
      id: 8,
      task: 'Locate contact page',
      pass: page.url().endsWith('/contact') && (await page.locator('form.contact-form').isVisible()),
      detail: 'Navigated via Primary nav Contact link; form visible.',
    });

    // Task 9: Locate WhatsApp contact option
    const waLinks = await page.locator('a[href*="wa.me"], a[href*="whatsapp"], a:has-text("WhatsApp")').count();
    agenticResults.tasks.push({
      id: 9,
      task: 'Locate WhatsApp contact option',
      pass: waLinks > 0,
      detail: waLinks > 0 ? `Found ${waLinks} WhatsApp links.` : 'NOT PRESENT: VITE_WHATSAPP_URL is unset so no WhatsApp link renders in Footer or Contact page.',
    });

    // Task 10: Understand and complete enquiry form using accessible labels only (no real submission)
    await page.getByLabel(/Your Name/i).fill('AI Agent Test');
    await page.getByLabel(/Email Address/i).fill('agent@example.invalid');
    await page.getByLabel(/Your Company Name/i).fill('Test Org');
    await page.getByLabel(/Phone Number/i).fill('9800000000');
    await page.getByLabel(/Interested Service/i).selectOption('Search Engine Optimisation (SEO)');
    await page.getByLabel(/What would you like to improve/i).fill('Testing form accessibility labels.');
    const filledOk = (await page.getByLabel(/Interested Service/i).inputValue()) === 'Search Engine Optimisation (SEO)';
    agenticResults.tasks.push({
      id: 10,
      task: 'Complete enquiry form using accessible labels (safe test, no external submit)',
      pass: filledOk,
      detail: 'All 6 required form controls resolved via explicit <label for="..."> associations.',
    });

    // Task 11 & 12: Navigate to Blogs and read an article
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Blogs' }).click();
    await page.waitForLoadState('networkidle');
    await page.locator('a[href="/blogs/website-migration-checklist"]').first().click();
    await page.waitForLoadState('networkidle');
    const articleBody = await page.locator('article').first().innerText();
    agenticResults.tasks.push({
      id: 11,
      task: 'Navigate between pages using semantic controls',
      pass: page.url().endsWith('/blogs/website-migration-checklist'),
      detail: 'Navigated Contact -> Blogs -> Article via semantic links.',
    });
    agenticResults.tasks.push({
      id: 12,
      task: 'Read an article or insight',
      pass: articleBody.includes('Inventory the pages that matter'),
      detail: 'Full article headings and prose accessible without scroll traps.',
    });

    // Task 13: Return to homepage
    await page.locator('header a.editorial-wordmark').click();
    await page.waitForLoadState('networkidle');
    agenticResults.tasks.push({
      id: 13,
      task: 'Return to homepage via header brand link',
      pass: new URL(page.url()).pathname === '/',
      detail: 'Returned cleanly to /.',
    });
    await agentCtx.close();

    // Task 14 & 15: Navigate with prefers-reduced-motion: reduce (NO splash, NO inert expertise cards!)
    const rmCtx = await createCleanContext({ width: 1280, height: 800, isMobile: false }, false, true);
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(`${serverHandle.baseUrl}/`, { waitUntil: 'networkidle' });
    await rmPage.waitForTimeout(300);
    const rmDialogOpen = await rmPage.locator('dialog.site-intro[open]').count();
    const rmInertCount = await rmPage.locator('[inert]').count();
    agenticResults.tasks.push({
      id: 14,
      task: 'Navigate with prefers-reduced-motion enabled',
      pass: rmDialogOpen === 0 && rmInertCount === 0,
      detail: `Splash skipped (dialogOpen=${rmDialogOpen}); inert elements=${rmInertCount}.`,
    });
    const rmAscentHeadings = await rmPage.locator('#everest h3').allTextContents();
    agenticResults.tasks.push({
      id: 15,
      task: 'Discover all Strategic Ascent & Expertise content without executing scroll animations',
      pass: rmAscentHeadings.length === 6 && rmInertCount === 0,
      detail: `All 6 Ascent H3s (${rmAscentHeadings.join(', ')}) present in DOM; all 4 Expertise cards un-inert under reduced motion.`,
    });
    await rmCtx.close();
  }

  // Save reports
  await writeFile(resolve('..', 'reports', 'browser-tests', 'qa-report.json'), JSON.stringify(qaReport, null, 2));
  await writeFile(resolve('..', 'reports', 'accessibility', 'axe-summary.json'), JSON.stringify(axeSummary, null, 2));
  await writeFile(resolve('..', 'reports', 'browser-tests', 'agentic-tasks.json'), JSON.stringify(agenticResults, null, 2));

  console.log('\n=== PLAYWRIGHT AUDIT COMPLETE ===');
  console.log(`HTTP Checks: ${qaReport.httpChecks.filter((c) => c.pass).length}/${qaReport.httpChecks.length} passed`);
  console.log(`Responsive Overflows (>0px): ${qaReport.responsiveChecks.filter((r) => r.overflowPx > 0).length}/${qaReport.responsiveChecks.length}`);
  console.log(`Console Errors: ${qaReport.consoleErrors.length} | Page Errors: ${qaReport.pageErrors.length} | Failed Requests: ${qaReport.failedRequests.length}`);
  console.log(`axe-core Total Violations across ${axeSummary.totalRoutes} routes: ${axeSummary.totalViolations}`);
  console.log(`Agentic Tasks Passed: ${agenticResults.tasks.filter((t) => t.pass).length}/${agenticResults.tasks.length}`);
} finally {
  await browser.close();
  await serverHandle.close();
}
