import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import liveAnchors from './live-anchors.json' with { type: 'json' };

const posts = Object.keys(liveAnchors).filter((url) => /^\/\d{4}\//.test(url));
const pages = ['/', '/archive/', '/portfolio/', '/gallery/', '/profile/', '/about/', '/404.html', ...posts];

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
  await expect(page.locator('.reel a[href] img')).toHaveCount(101);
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

test('gallery photos scroll, enlarge and close by keyboard', async ({ page }) => {
  await page.goto('/gallery/');
  const photos = page.getByRole('group', { name: 'Photos' });
  await expect(photos).toHaveAttribute('data-ready');
  await photos.locator('.reel a').first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(photos).toContainText('Photo 2 of 70');
  await expect(photos.locator('.reel a').nth(1)).toBeFocused();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Photo 2 of 70');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toContainText('Photo 70 of 70');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(photos).toContainText('Photo 70 of 70');
});

test('gallery videos play in place and stop when you move on', async ({ page }) => {
  await offline(page);
  await page.goto('/gallery/');
  const videos = page.getByRole('group', { name: 'Videos' });
  await videos.scrollIntoViewIfNeeded();
  await expect(videos).toHaveAttribute('data-ready');
  await videos.locator('.reel a').first().click();
  await expect(videos.locator('iframe')).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\//);
  await videos.getByRole('button', { name: 'Next video' }).click();
  await expect(videos).toContainText('Video 2 of 31');
  await expect(videos.locator('iframe')).toHaveCount(0);
});

test('the theme choice is remembered', async ({ page }) => {
  await page.goto('/about/');
  await page.getByRole('button', { name: /Switch between dark and light/ }).click();
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass('dark');
});

test('visits can be counted on the live address', async ({ page, baseURL }) => {
  // The local build under the live host name. Nothing reaches Google.
  await page.route('https://abhitronix.github.io/**', async (route) => {
    const response = await page.request.get(baseURL + new URL(route.request().url()).pathname);
    await route.fulfill({ response });
  });
  await page.route(/googletagmanager|google-analytics|analytics\.google/, (route) => route.fulfill({ body: '', contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  const loaded = page.waitForRequest(/googletagmanager\.com\/gtag\/js\?id=G-XMZCQ3KBNJ/);
  await page.goto('https://abhitronix.github.io/about/');
  await loaded;
  for (const host of ['analytics.google.com', 'www.google-analytics.com', 'region1.google-analytics.com'])
    expect(await page.evaluate((h) => fetch(`https://${h}/g/collect`, { method: 'POST' }).then((r) => r.ok, () => false), host), host).toBe(true);
});

test('the project notice stays closed once closed', async ({ page }) => {
  const notice = page.getByRole('complementary', { name: 'New project' });
  await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null)); // redrawing it at every size is slow
  await page.goto('/');
  await expect(notice.getByRole('link')).toHaveAttribute('href', 'https://abhitronix.github.io/fast-mcp-gears/latest/');
  const size = page.viewportSize()!;
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no slide, so positions are final
  for (const [width, height] of [[320, 568], [320, 640], [360, 640], [390, 800], [667, 375], [768, 640], [768, 768], [1023, 768], [1024, 600], [1280, 500], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const covered = await page.evaluate(() => {
      const box = document.querySelector('[data-promo]')!.getBoundingClientRect();
      return [...document.querySelectorAll('.hero h1, .hero h1 ~ p, .hero h1 ~ div a, .hero > .wrap:not(:has(h1))')].some((e) => {
        const b = e.getBoundingClientRect();
        return box.width > 0 && box.left < b.right && b.left < box.right && box.top < b.bottom && b.top < box.bottom;
      });
    });
    expect(covered, `covers text at ${width} by ${height}`).toBe(false);
  }
  await page.setViewportSize(size);
  // Floats on wide screens, scrolls away on small ones
  await page.evaluate(() => scrollTo({ top: 2500, behavior: 'instant' }));
  if (size.width >= 1024) await expect(notice).toBeInViewport({ ratio: 1 });
  else await expect(notice).not.toBeInViewport();
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await notice.getByRole('button', { name: 'Close this notice' }).click();
  await expect(notice).toBeHidden();
  await page.reload();
  await expect(page.locator('.hero')).toHaveClass(/no-gl/); // scripts have run
  await expect(notice).toBeHidden();
});

test('opening the announced project or pressing Escape closes the notice', async ({ page }) => {
  const notice = page.getByRole('complementary', { name: 'New project' });
  await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null)); // drawing it is slow
  await page.route('**/fast-mcp-gears/**', (route) => route.fulfill({ body: 'docs', contentType: 'text/html' }));
  await page.goto('/');
  await notice.getByRole('link').click();
  await page.waitForURL('**/fast-mcp-gears/latest/');
  await page.goto('/');
  await expect(page.locator('.hero')).toHaveClass(/no-gl/); // scripts have run
  await expect(notice).toBeHidden();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(notice).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(notice).toBeHidden();
});
