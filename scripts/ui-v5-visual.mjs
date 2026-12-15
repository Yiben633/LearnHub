import { readdir, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const root = resolve('design-reference/stitch_thi_t_k_l_i_giao_di_n');
const output = resolve('docs/ui-v5/visual');
const appUrl = process.env.LEARNHUB_VISUAL_URL ?? 'http://127.0.0.1:5173';
const filter = process.argv[2] ?? '';
const theme = process.argv[3] === 'dark' ? 'dark' : 'light';
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sizes = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 375, height: 812 },
};
const appPages = [
  ['home', '/'],
  ['catalog', '/courses'],
  ['login', '/login'],
  ['register', '/register'],
  ['student-preview', '/dev/portals/student'],
  ['instructor-preview', '/dev/portals/instructor'],
  ['admin-preview', '/dev/portals/admin'],
];

await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-first-run', '--disable-background-networking'],
});

async function capture(label, url, size) {
  const context = await browser.newContext({
    viewport: sizes[size],
    colorScheme: theme,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    if (label.startsWith('app-')) {
      await page.locator('h1').first().waitFor({ timeout: 15_000 });
    }
    await page.waitForTimeout(500);
    const errors = await page.locator('body').innerText();
    if (!errors.trim()) throw new Error('Trang không có nội dung.');
    if (label.startsWith('app-')) {
      const overflow = await page.evaluate(
        () =>
          globalThis.document.documentElement.scrollWidth -
          globalThis.innerWidth,
      );
      if (overflow > 1) throw new Error(`Tràn ngang ${overflow}px`);
      if (size === 'mobile' && label === 'app-home') {
        await page.getByRole('button', { name: 'Mở menu điều hướng' }).click();
        await page.getByRole('link', { name: 'Khóa học' }).last().waitFor();
        await page.getByRole('button', { name: 'Đóng' }).click();
      }
    }
    await page.screenshot({
      path: join(
        output,
        `${label}-${size}${theme === 'dark' ? '-dark' : ''}.png`,
      ),
      fullPage: true,
      animations: 'disabled',
    });
    console.log(
      `${label}-${size}: PASS ${page.url()} ${errors.length} text chars`,
    );
  } catch (error) {
    console.error(
      `${label}-${size}: FAIL ${error instanceof Error ? error.message : String(error)}`,
    );
  } finally {
    await context.close();
  }
}

try {
  for (const [name, path] of appPages) {
    if (filter && !name.includes(filter)) continue;
    for (const size of Object.keys(sizes)) {
      await capture(`app-${name}`, new URL(path, appUrl).href, size);
    }
  }
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (filter && !entry.name.includes(filter)) continue;
    const reference = pathToFileURL(join(root, entry.name, 'code.html')).href;
    const size = entry.name.endsWith('_mobile') ? 'mobile' : 'desktop';
    await capture(`stitch-${entry.name}`, reference, size);
  }
} finally {
  await browser.close();
}
