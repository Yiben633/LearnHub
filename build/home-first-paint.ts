import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import type { Plugin } from 'vite';

import { ToastProvider, ToastViewport } from '../src/components/ui/toast.tsx';
import {
  LoginIntro,
  LoginPlaceholder,
} from '../src/features/auth/pages/login-intro.tsx';
import {
  HomeCategoriesHeading,
  HomeHero,
} from '../src/features/courses/components/home-hero.tsx';
import { heroImageSizes } from '../src/features/courses/hero-image-sizes.ts';
import { AuthFrame } from '../src/layouts/auth-layout.tsx';
import { PublicFrame } from '../src/layouts/public-frame.tsx';

const preloadMarker = '<!-- home-image-preload -->';
const frameMarker = '<!-- home-first-paint -->';

export function homeFirstPaint(recoveryEnabled = false): Plugin {
  return {
    name: 'learnhub-home-first-paint',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return;
        for (const marker of [preloadMarker, frameMarker]) {
          const first = html.indexOf(marker);
          if (first === -1 || first !== html.lastIndexOf(marker)) {
            throw new Error(`Expected one home HTML marker ${marker}`);
          }
        }

        const entry = html.match(
          /<script\b(?=[^>]*\btype="module")(?=[^>]*\bsrc="([^"]+)")[^>]*><\/script>/,
        );
        if (!entry?.[1]) throw new Error('Missing LearnHub module entry');
        const outputs = Object.values(bundle);
        function imageForWidth(width: number) {
          const asset = outputs.find(
            (output) =>
              output.type === 'asset' &&
              output.names.includes(`learnhub-study-hero-${width}.webp`),
          );
          if (!asset) throw new Error(`Missing ${width}px home hero image`);
          return `/${asset.fileName}`;
        }
        const image = imageForWidth(1120);
        const imageSet = `${imageForWidth(480)} 480w, ${imageForWidth(768)} 768w, ${image} 1120w`;
        const frame = renderToStaticMarkup(
          createElement(
            StaticRouter,
            { location: '/' },
            createElement(PublicFrame, {
              children: createElement(
                'div',
                { className: 'grid gap-12 sm:gap-16' },
                createElement(HomeHero, { image, imageSet }),
                createElement(HomeCategoriesHeading),
              ),
            }),
          ),
        );
        const loginFrame = renderToString(
          createElement(
            StaticRouter,
            { location: '/login' },
            createElement(
              ToastProvider,
              { duration: 5000 },
              createElement(
                AuthFrame,
                null,
                createElement(
                  LoginIntro,
                  null,
                  createElement(LoginPlaceholder, { recoveryEnabled }),
                ),
              ),
              createElement(ToastViewport),
            ),
          ),
        );

        return html
          .replace(entry[0], '')
          .replace(
            preloadMarker,
            `<script>
if (location.pathname === '/') {
  const preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'image';
  preload.setAttribute('fetchpriority', 'high');
  preload.setAttribute('imagesizes', ${JSON.stringify(heroImageSizes)});
  preload.setAttribute('imagesrcset', ${JSON.stringify(imageSet)});
  document.head.append(preload);
}
</script>`,
          )
          .replace(
            frameMarker,
            `<template id="home-first-paint">${frame}</template>
<template id="login-first-paint">${loginFrame}</template>
<script>
(() => {
  const homeTemplate = document.getElementById('home-first-paint');
  const loginTemplate = document.getElementById('login-first-paint');
  let started = false;
  function launch() {
    if (started) return;
    started = true;
    const entry = document.createElement('script');
    entry.type = 'module';
    entry.crossOrigin = 'anonymous';
    entry.src = ${JSON.stringify(entry[1])};
    document.head.append(entry);
  }
  if (location.pathname !== '/') {
    homeTemplate.remove();
    if (location.pathname === '/login' || location.pathname === '/login/') {
      const root = document.getElementById('root');
      root.dataset.loginFirstPaint = '';
      root.append(loginTemplate.content);
    }
    loginTemplate.remove();
    launch();
    return;
  }
  loginTemplate.remove();
  const homeRoot = document.getElementById('root');
  homeRoot.dataset.homeFirstPaint = '';
  homeRoot.append(homeTemplate.content);
  homeTemplate.remove();
  const image = homeRoot.querySelector('img');
  const fallback = setTimeout(launch, 400);
  function afterPaint() {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      clearTimeout(fallback);
      launch();
    }));
  }
  if (image.complete) afterPaint();
  else {
    image.addEventListener('load', afterPaint, { once: true });
    image.addEventListener('error', launch, { once: true });
  }
})();
</script>`,
          );
      },
    },
  };
}
