// 개발 검증용: Node.js + Playwright가 있을 때 실행. 웹사이트 자체에는 의존성 없음.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const base = process.env.TEST_URL || 'http://127.0.0.1:8765';
const api = '**/api.github.com/users/bjw0922/repos?**';
const sample = [
  { name: 'Demo-Python', description: 'Python 프로젝트', language: 'Python', stargazers_count: 3, forks_count: 1, html_url: 'https://github.com/bjw0922' },
  { name: 'Demo-Web', description: '웹 프로젝트', language: 'HTML', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/bjw0922' }
];
const repos = process.env.REPOS_JSON ? JSON.parse(fs.readFileSync(process.env.REPOS_JSON)) : sample;
const shots = path.join(__dirname, '../docs/screenshots');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let mode = 'success';
  await page.route(api, async (route) => {
    if (mode === 'slow') await new Promise((resolve) => setTimeout(resolve, 2200));
    await route.fulfill({ status: mode === 'error' ? 403 : 200, contentType: 'application/json', body: JSON.stringify(mode === 'empty' ? [] : mode === 'error' ? { message: 'API rate limit exceeded' } : repos) });
  });
  const open = async () => {
    await page.goto(base);
  };
  const revealAll = async () => {
    for (const section of await page.locator('.reveal').all()) {
      await section.locator('.eyebrow').scrollIntoViewIfNeeded();
      await page.waitForTimeout(650);
    }
    await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await page.waitForTimeout(400);
  };
  await open();
  await page.locator('.project-card').first().waitFor();
  assert.equal(await page.locator('.project-card').count(), repos.length);
  assert.equal(await page.locator('.nav-menu').isVisible(), true);
  assert.equal(await page.locator('#menu-toggle').isVisible(), false);
  assert.equal(await page.locator('img').evaluate((e) => e.complete && e.naturalWidth > 0), true);
  await revealAll();
  assert.equal(await page.locator('.reveal.pending').count(), 0);
  await page.screenshot({ path: path.join(shots, 'desktop.png'), fullPage: true });
  console.log('PASS desktop, sections, profile image, API success, IntersectionObserver');

  await page.locator('#theme-toggle').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.locator('.project-card').first().waitFor();
  await revealAll();
  await page.screenshot({ path: path.join(shots, 'dark-mode.png'), fullPage: true });
  await page.locator('#theme-toggle').click();
  console.log('PASS dark mode + localStorage + refresh');

  await page.locator('#skills').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => window.scrollY >= 300 && document.querySelector('#header').classList.contains('scrolled'));
  assert.equal(await page.locator('#header').evaluate((e) => e.classList.contains('scrolled')), true);
  await page.locator('#scroll-top').click();
  await page.waitForFunction(() => window.scrollY === 0 && document.querySelector('#scroll-top').hidden);
  assert.equal(await page.locator('#scroll-top').isVisible(), false);
  console.log('PASS scroll header + scroll top');

  const filter = page.locator('.filter-button').nth(1);
  const lang = await filter.getAttribute('data-filter');
  await filter.click();
  assert.equal(await page.locator('.project-card').count(), repos.filter((r) => (r.language || '기타') === lang).length);
  await page.locator('button[data-filter="all"]').click();
  assert.equal(await page.locator('.project-card').count(), repos.length);
  console.log('PASS language filter');

  await page.locator('#contact-form button[type=submit]').click();
  for (const id of ['name','email','message']) assert.equal(await page.locator('#'+id).getAttribute('aria-invalid'), 'true');
  await page.locator('#name').fill('테스트');
  await page.locator('#email').fill('invalid');
  assert.match(await page.locator('#email-error').textContent(), /이메일 형식/);
  await page.locator('#email').fill('test@example.com');
  await page.locator('#message').fill('폼 테스트');
  await page.locator('#contact-form button[type=submit]').click();
  assert.equal(await page.locator('#form-success').isVisible(), true);
  assert.equal(await page.locator('#email').inputValue(), '');
  console.log('PASS required fields + invalid email + valid submission');

  mode = 'error';
  await open();
  await page.locator('#retry-button').waitFor();
  assert.match(await page.locator('#project-status').textContent(), /요청 제한/);
  await page.locator('#projects .eyebrow').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.locator('#project-status').screenshot({ path: path.join(shots, 'api-error.png') });
  mode = 'success';
  await page.locator('#retry-button').click();
  await page.locator('.project-card').first().waitFor();
  mode = 'empty';
  await open();
  await page.waitForFunction(() => document.querySelector('#project-status').textContent.includes('표시할 프로젝트가 없습니다'));
  await page.locator('#projects .eyebrow').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.locator('#project-status').screenshot({ path: path.join(shots, 'api-empty.png') });
  mode = 'slow';
  await open();
  await page.locator('.spinner').waitFor();
  assert.match(await page.locator('#project-status').textContent(), /로딩 중/);
  await page.locator('#projects .eyebrow').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.locator('#project-status').screenshot({ path: path.join(shots, 'api-loading.png') });
  await page.locator('.project-card').first().waitFor();
  console.log('PASS loading, 403 error, retry, empty');

  mode = 'success';
  await page.setViewportSize({ width: 390, height: 844 });
  await open();
  assert.equal(await page.locator('#menu-toggle').isVisible(), true);
  assert.equal(await page.locator('#nav-menu').isVisible(), false);
  await page.locator('#menu-toggle').click();
  assert.equal(await page.locator('#nav-menu').isVisible(), true);
  await page.screenshot({ path: path.join(shots, 'mobile-menu.png') });
  await page.locator('#menu-toggle').click();
  assert.equal(await page.locator('#nav-menu').isVisible(), false);
  await page.locator('#menu-toggle').click();
  await page.locator('#nav-menu a[href="#about"]').click();
  assert.equal(await page.locator('#nav-menu').isVisible(), false);
  await page.waitForFunction(() => window.scrollY > 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await page.locator('.project-card').first().waitFor();
  await revealAll();
  await page.screenshot({ path: path.join(shots, 'mobile.png'), fullPage: true });
  await page.setViewportSize({ width: 768, height: 1024 });
  assert.equal(await page.locator('#nav-menu').isVisible(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  console.log('PASS mobile menu, smooth anchor, no overflow, tablet layout');

  const system = await browser.newContext({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const dark = await system.newPage();
  await dark.route(api, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(repos) }));
  await dark.goto(base);
  assert.equal(await dark.locator('html').getAttribute('data-theme'), 'dark');
  assert.equal(await dark.locator('.reveal.pending').count(), 0);
  console.log('PASS system dark theme + reduced motion');
  assert.deepEqual(errors, []);
  console.log('PASS no uncaught JavaScript errors');
  await browser.close();
}
main().catch((error) => { console.error(error); process.exit(1); });
