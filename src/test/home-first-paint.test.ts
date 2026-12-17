// @vitest-environment node
import type { IndexHtmlTransformContext } from 'vite';
import { describe, expect, it } from 'vitest';

import { homeFirstPaint } from '../../build/home-first-paint';

const preloadMarker = '<!-- home-image-preload -->';
const frameMarker = '<!-- home-first-paint -->';
const html = `<head>${preloadMarker}<script type="module" crossorigin src="/assets/index-demo.js"></script></head><body><div id="root"></div>${frameMarker}</body>`;

const context: IndexHtmlTransformContext = {
  filename: 'index.html',
  path: '/',
  bundle: Object.fromEntries(
    [480, 768, 1120].map((width) => {
      const name = `learnhub-study-hero-${width}.webp`;
      const fileName = `assets/${name}`;
      return [
        fileName,
        {
          type: 'asset',
          fileName,
          name,
          names: [name],
          originalFileName: null,
          originalFileNames: [],
          source: new Uint8Array(),
        },
      ] as const;
    }),
  ),
};

describe('production home HTML hook', () => {
  it('renders the home decorations and grouped navigation before the app starts', () => {
    const htmlHook = homeFirstPaint().transformIndexHtml;
    if (!htmlHook || typeof htmlHook === 'function')
      throw new Error('Expected an ordered HTML hook');
    const result: unknown = Reflect.apply(htmlHook.handler, undefined, [
      html,
      context,
    ]);

    expect(result).toEqual(expect.stringContaining('id="home-first-paint"'));
    expect(result).toEqual(
      expect.stringContaining('class="page-backdrop" aria-hidden="true"'),
    );
    expect(result).toEqual(
      expect.stringMatching(/<header[^>]+\bborder-b[^>]+border-border\b/),
    );
  });

  it.each([false, true])(
    'renders a public login preview without a credential form (recovery %s)',
    (recoveryEnabled) => {
      const hook = homeFirstPaint(recoveryEnabled).transformIndexHtml;
      if (!hook || typeof hook === 'function')
        throw new Error('Expected an ordered HTML hook');

      const output: unknown = Reflect.apply(hook.handler, undefined, [
        html,
        context,
      ]);
      const login = String(output).match(
        /<template id="login-first-paint">([\s\S]+?)<\/template>/,
      )?.[1];

      expect(login).toContain('Dùng email và mật khẩu');
      expect(login).toContain('href="/register/student"');
      expect(login?.includes('href="/forgot-password"')).toBe(recoveryEnabled);
      expect(login).not.toMatch(/<(?:form|input)\b/);
      expect(output).toContain("location.pathname === '/login/'");
    },
  );

  it.each([preloadMarker, frameMarker])(
    'rejects a build missing %s',
    (marker) => {
      const htmlHook = homeFirstPaint().transformIndexHtml;
      if (!htmlHook || typeof htmlHook === 'function')
        throw new Error('Expected an ordered HTML hook');
      expect(() =>
        Reflect.apply(htmlHook.handler, undefined, [
          html.replace(marker, ''),
          context,
        ]),
      ).toThrow(`Expected one home HTML marker ${marker}`);
    },
  );
});
