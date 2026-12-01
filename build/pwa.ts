import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import type { Plugin } from 'vite';

const publicFiles = [
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/learnhub-192.png',
  '/icons/learnhub-512.png',
  '/icons/learnhub-maskable-512.png',
];

export function pwa(): Plugin {
  let root: string;
  let publicDir: string;

  return {
    name: 'learnhub-pwa',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      publicDir = config.publicDir;
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const worker = await readFile(
          resolve(root, 'build/service-worker.js'),
          'utf8',
        );
        if (!bundle['index.html'])
          this.error('LearnHub PWA requires index.html.');

        const emittedFiles = Object.values(bundle)
          .filter(
            ({ fileName }) =>
              fileName === 'index.html' ||
              /^assets\/[\w.-]+\.(?:js|css|avif|webp|png|jpe?g|svg|woff2?)$/.test(
                fileName,
              ),
          )
          .sort((left, right) => left.fileName.localeCompare(right.fileName));
        const hash = createHash('sha256');
        const paths = [
          ...publicFiles,
          ...emittedFiles.map(({ fileName }) => `/${fileName}`),
        ];

        hash.update(worker);
        for (const file of emittedFiles) {
          hash.update(file.fileName);
          hash.update(file.type === 'chunk' ? file.code : file.source);
        }
        for (const path of publicFiles) {
          hash.update(path);
          hash.update(await readFile(resolve(publicDir, path.slice(1))));
        }

        const version = hash.digest('hex').slice(0, 20);
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `const STATIC_CACHE = 'learnhub-static-${version}';\nconst PRECACHE_URLS = ${JSON.stringify(paths)};\n${worker}`,
        });
      },
    },
  };
}
