/* global document, innerWidth, getComputedStyle */
import { readFile } from 'node:fs/promises';

import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

try {
  for (const width of [375, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
    });
    await page.goto('http://127.0.0.1:5173/forgot-password');
    await page.getByRole('heading', { name: 'Quên mật khẩu' }).waitFor();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    if (overflow > 1)
      throw new Error(`Viewport ${width}: overflow ${overflow}px`);
    await page.screenshot({
      path: `docs/ui-v5-1-forgot-${width}.png`,
      fullPage: true,
    });
    console.log(`forgot ${width}: PASS`);
    await page.close();
  }
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
    });
    await page.route('**/auth/v1/recover*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{}',
      }),
    );
    await page.goto('http://127.0.0.1:5173/forgot-password');
    await page.getByLabel('Email').fill('synthetic@gmail.com');
    await page.getByRole('button', { name: 'Gửi mã xác nhận' }).click();
    await page.getByRole('heading', { name: 'Xác minh email' }).waitFor();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    if (overflow > 1) throw new Error(`OTP ${width}: overflow ${overflow}px`);
    await page.screenshot({
      path: `docs/ui-v5-1-otp-${width}.png`,
      fullPage: true,
    });
    console.log(`otp ${width}: PASS visual fixture`);
    await page.close();
  }
  const css = await readFile(
    'src/components/common/authenticated-background.css',
    'utf8',
  );
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await browser.newPage({ reducedMotion });
    await page.setContent(
      '<div data-portal="student"><div class="authenticated-background" data-animated="true"></div></div>',
    );
    await page.addStyleTag({ content: css });
    const layer = page.locator('.authenticated-background');
    const before = () =>
      layer.evaluate((element) => {
        const style = getComputedStyle(element, '::before');
        return { name: style.animationName, transform: style.transform };
      });
    const start = await before();
    await page.waitForTimeout(800);
    const moved = await before();
    if (reducedMotion === 'no-preference') {
      if (start.name === 'none' || start.transform === moved.transform)
        throw new Error('Background did not animate');
      await layer.evaluate((element) =>
        element.setAttribute('data-paused', ''),
      );
      const paused = await layer.evaluate(
        (element) => getComputedStyle(element, '::before').animationPlayState,
      );
      if (paused !== 'paused')
        throw new Error('Hidden tab did not pause motion');
      await layer.evaluate((element) =>
        element.setAttribute('data-animated', 'false'),
      );
      if ((await before()).name !== 'none')
        throw new Error('Background did not stop');
    } else if (start.name !== 'none') {
      throw new Error('Reduced motion was ignored');
    }
    console.log(`background ${reducedMotion}: PASS`);
    await page.close();
  }
} finally {
  await browser.close();
}
