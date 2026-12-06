import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

import { pwa } from './build/pwa.ts';
import { readPublicSupabaseConfig } from './src/config/environment.ts';

export default defineConfig(async ({ command, isPreview, mode }) => {
  const env = loadEnv(mode, '.', ['VITE_SUPABASE_', 'VITE_AUTH_']);
  const { config, issues } = readPublicSupabaseConfig(env, command === 'build');
  const recoveryEnabled = env.VITE_AUTH_RECOVERY_ENABLED === 'true';
  const homePlugin =
    command === 'build' && config
      ? (await import('./build/home-first-paint.ts')).homeFirstPaint(
          recoveryEnabled,
        )
      : null;
  return {
    plugins: [react(), tailwindcss(), homePlugin, pwa()],
    resolve: { tsconfigPaths: true },
    envPrefix: [],
    define: {
      __LEARNHUB_UI_KIT_ENABLED__: JSON.stringify(
        command === 'serve' && !isPreview,
      ),
      __LEARNHUB_ENVIRONMENT_ISSUES__: JSON.stringify(issues),
      __LEARNHUB_SUPABASE_CONFIG__: JSON.stringify(config),
      __LEARNHUB_AUTH_RECOVERY_ENABLED__: JSON.stringify(recoveryEnabled),
      __LEARNHUB_AUTH_PROFILE_CODE_LENGTH__: JSON.stringify(
        recoveryEnabled &&
          env.VITE_AUTH_PROFILE_CODE_ENABLED === 'true' &&
          /^(?:[6-9]|10)$/.test(env.VITE_AUTH_EMAIL_OTP_LENGTH ?? '')
          ? Number(env.VITE_AUTH_EMAIL_OTP_LENGTH)
          : null,
      ),
      __LEARNHUB_AUTH_GMAIL_INBOX_ENABLED__: JSON.stringify(
        env.VITE_AUTH_EMAIL_INBOX === 'gmail',
      ),
    },
    test: {
      environment: 'jsdom',
      pool: 'threads',
      maxWorkers: 1,
      testTimeout: 20_000,
      setupFiles: ['./src/test/setup.ts'],
    },
  };
});
