import assert from 'node:assert/strict';
import process from 'node:process';
import console from 'node:console';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

export async function verifyPortals(clients, endpoint, publicKey) {
  process.env.VITE_SUPABASE_URL = endpoint;
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = publicKey;
  const server = await createServer({
    server: { host: '127.0.0.1', port: 5185, strictPort: true },
    logLevel: 'error',
  });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const origin = 'http://127.0.0.1:5185';
    async function portal(role, touch = false) {
      const {
        data: { session },
      } = await clients[role].auth.getSession();
      const page = await browser.newPage({
        hasTouch: touch,
        viewport: { width: touch ? 375 : 1440, height: 900 },
        storageState: {
          cookies: [],
          origins: [
            {
              origin,
              localStorage: [
                { name: 'sb-127-auth-token', value: JSON.stringify(session) },
              ],
            },
          ],
        },
      });
      page.setDefaultTimeout(20000);
      if (touch)
        await page.routeWebSocket('**/realtime/v1/websocket**', (socket) =>
          socket.close(),
        );
      const loaded = page.waitForResponse(
        (response) =>
          response.url().includes('/rest/v1/event_theme_settings') &&
          response.ok(),
      );
      await page.goto(
        origin +
          '/' +
          role +
          (role === 'admin' ? '/event-themes' : '/dashboard'),
      );
      await page.locator('[data-portal="' + role + '"]').waitFor();
      await loaded;
      return page;
    }
    const [admin, student, instructor] = await Promise.all(
      ['admin', 'student', 'instructor'].map((role) => portal(role)),
    );
    const portals = [student, instructor];
    const mobile = await portal('student', true);
    const card = admin.locator('article');
    await card.nth(1).getByRole('button').first().click();
    await admin.locator('section [data-event-theme="tet"]').waitFor();
    for (const page of portals)
      await page.locator('[data-portal][data-event-theme="default"]').waitFor();
    await admin.waitForTimeout(2500);
    for (const [index, theme] of [
      [1, 'tet'],
      [3, 'halloween'],
      [2, 'teachers_day'],
      [4, 'christmas'],
      [0, 'default'],
    ]) {
      if (index)
        await card
          .nth(index)
          .getByRole('button', { name: 'Kích hoạt', exact: true })
          .click();
      else
        await admin
          .getByRole('button', { name: 'Tắt sự kiện', exact: true })
          .click();
      const start = Date.now();
      await admin
        .getByRole('button', {
          name: index ? 'Xác nhận kích hoạt' : 'Tắt sự kiện',
          exact: true,
        })
        .last()
        .click();
      await Promise.all(
        portals.map((page) =>
          page
            .locator('[data-portal][data-event-theme="' + theme + '"]')
            .waitFor(),
        ),
      );
      console.log(theme, Date.now() - start, 'ms');
      for (const page of portals) {
        const layer = page.locator('.event-decoration-layer');
        assert.equal(await layer.count(), index ? 1 : 0);
        const cursor = await page
          .locator('[data-portal]')
          .evaluate((el) => globalThis.getComputedStyle(el).cursor);
        assert.equal(cursor.includes('url('), !!index);
        if (index) {
          assert.equal(
            await layer.evaluate(
              (el) => globalThis.getComputedStyle(el).pointerEvents,
            ),
            'none',
          );
          assert.ok(
            await layer.evaluate(
              (el) => el.getAnimations({ subtree: true }).length > 0,
            ),
          );
          await page.screenshot({
            path:
              '.local-qa-v515/' +
              theme +
              (page === student ? '-student' : '-instructor') +
              '.png',
          });
        }
      }
      if (index === 1) {
        await mobile
          .locator('[data-portal][data-event-theme="tet"]')
          .waitFor({ timeout: 36000 });
        assert.ok(
          !(
            await mobile
              .locator('[data-portal]')
              .evaluate((el) => globalThis.getComputedStyle(el).cursor)
          ).includes('url('),
        );
        console.log('touch fallback', Date.now() - start, 'ms');
        await mobile.goto(
          origin + '/quiz/00000000-0000-4000-8000-000000000001',
        );
        await mobile.locator('[data-portal][data-event-theme="tet"]').waitFor();
        assert.equal(
          await mobile
            .locator('.event-decoration-layer,[data-event-cursor]')
            .count(),
          0,
        );
        await mobile.close();
      }
      if (index === 4) {
        await student.reload();
        await student
          .locator('[data-theme="christmas"].event-decoration-layer')
          .waitFor();
        await student.emulateMedia({
          reducedMotion: 'reduce',
          colorScheme: 'dark',
        });
        for (const width of [375, 768]) {
          await student.setViewportSize({ width, height: 850 });
          assert.equal(
            await student.locator('.event-decoration-layer').isVisible(),
            false,
          );
          assert.ok(
            await student.evaluate(
              () =>
                globalThis.document.documentElement.scrollWidth <=
                globalThis.innerWidth,
            ),
          );
          await student.screenshot({
            path: '.local-qa-v515/student-' + width + '.png',
          });
        }
      }
    }
  } finally {
    await browser?.close();
    await server.close();
    const { data } = await clients.admin
      .from('event_theme_settings')
      .select('*')
      .single();
    if (data && data.active_theme !== 'default') {
      const { error } = await clients.admin.rpc('set_event_theme', {
        p_theme: 'default',
        p_expected_version: data.version,
      });
      assert.equal(error, null);
    }
  }
}
