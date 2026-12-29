import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import liveAnchors from './live-anchors.json' with { type: 'json' };

const posts = Object.keys(liveAnchors).filter((url) => /^\/\d{4}\//.test(url));
const pages = ['/', '/archive/', '/portfolio/', '/gallery/', '/about/', '/404.html', ...posts];

/** Video players are other people's pages, and tests should not depend on the network. */
const offline = (page: Page) => page.route(/youtube/, (route) => route.fulfill({ body: '', contentType: 'text/html' }));

for (const url of pages) {
  test(`${url} loads cleanly and fits every width`, async ({ page }) => {
    await offline(page);
    const problems: string[] = [];
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `overflow at ${width}`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });

  for (const theme of ['dark', 'light'])
    test(`${url} is accessible in ${theme}`, async ({ page }) => {
      await offline(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
      await page.goto(url);
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? 'dark' : '');
      const { violations } = await new AxeBuilder({ page }).exclude('iframe').analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 4).join(' ')}`)).toEqual([]);
    });
}

test('every page works without scripts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'VidGear' })).toBeVisible();
  expect(await page.locator('.hero').evaluate((e) => getComputedStyle(e).backgroundImage)).toContain('lorenz.svg');
  await page.goto('/archive/');
  await expect(page.locator('[data-tags]')).toHaveCount(posts.length);
  await page.goto('/gallery/');
  await expect(page.locator('main a img')).toHaveCount(87);
  await context.close();
});

test('the background moves, pauses and stays still when asked to', async ({ page }) => {
  const x = page.locator('[data-axis]').first();
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-ready', '');
  const first = await x.textContent();
  await expect(x).not.toHaveText(first!, { timeout: 15_000 }); // slow without a graphics card
  await page.getByRole('button', { name: 'Pause the background' }).click();
  const paused = await x.textContent();
  await page.waitForTimeout(400);
  await expect(x).toHaveText(paused!);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Play the background' })).toBeVisible();
  const still = await x.textContent();
  await page.waitForTimeout(400);
  await expect(x).toHaveText(still!);
});

test('blog topics filter, in any letter case, and survive going back', async ({ page }) => {
  const shown = page.locator('[data-tags]:visible');
  await page.goto('/archive/?tag=OPENCV');
  await expect(page.locator('a[data-tag="opencv"]')).toHaveAttribute('aria-current', 'true');
  const some = await shown.count();
  expect(some).toBeGreaterThan(0);
  expect(some).toBeLessThan(posts.length);
  await page.locator('a[data-tag=""]').click();
  await expect(shown).toHaveCount(posts.length);
  await page.goBack();
  await expect(shown).toHaveCount(some);
  await page.goto('/archive/?tag=nonsense');
  await expect(shown).toHaveCount(posts.length);
});

test('gallery opens, steps through and closes by keyboard', async ({ page }) => {
  await offline(page);
  await page.goto('/gallery/');
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
  const first = page.locator('main a:has(img)').first();
  await first.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Photo 1 of 70');
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toContainText('Photo 2 of 70');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toContainText('Video 17 of 17');
  await expect(dialog.locator('iframe')).toHaveAttribute('src', /youtube-nocookie/);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

test('the theme choice is remembered', async ({ page }) => {
  await page.goto('/about/');
  await page.getByRole('button', { name: /Switch between dark and light/ }).click();
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass('dark');
});
