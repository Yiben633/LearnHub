import { describe, expect, it } from 'vitest';

import { readPublicSupabaseConfig, validateEnvironment } from './environment';

const publishableKey = 'sb_publishable_test_fixture';

describe('validateEnvironment', () => {
  it('allows local development without Supabase configuration', () => {
    expect(validateEnvironment({}, false)).toEqual([]);
    expect(readPublicSupabaseConfig({}, false).config).toBeNull();
  });

  it('reports both required fields for a production build without configuration', () => {
    expect(validateEnvironment({}, true)).toEqual([
      expect.stringContaining('VITE_SUPABASE_URL'),
      expect.stringContaining('VITE_SUPABASE_PUBLISHABLE_KEY'),
    ]);
  });

  it('allows production configuration with an HTTPS origin and a publishable key', () => {
    expect(
      validateEnvironment(
        {
          VITE_SUPABASE_URL: 'https://demo.example.test',
          VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey,
        },
        true,
      ),
    ).toEqual([]);
  });

  it('allows loopback over HTTP only in development', () => {
    const environment = {
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    };

    expect(validateEnvironment(environment, false)).toEqual([]);
    expect(validateEnvironment(environment, true)).toEqual([
      expect.stringContaining('HTTPS'),
    ]);
  });

  it('reports incomplete development configuration', () => {
    expect(
      validateEnvironment(
        { VITE_SUPABASE_URL: 'https://demo.example.test' },
        false,
      ),
    ).toEqual([expect.stringContaining('VITE_SUPABASE_PUBLISHABLE_KEY')]);
  });

  it('rejects a URL with embedded credentials and a private key without echoing the values', () => {
    const privateKey = ['sb', 'secret', 'test_fixture'].join('_');
    const issues = validateEnvironment(
      {
        VITE_SUPABASE_URL: 'https://demo:credential@example.test',
        VITE_SUPABASE_PUBLISHABLE_KEY: privateKey,
      },
      true,
    );

    expect(issues).toHaveLength(2);
    expect(issues.join(' ')).not.toContain(privateKey);
    expect(issues.join(' ')).not.toContain('credential');
    expect(
      readPublicSupabaseConfig(
        {
          VITE_SUPABASE_URL: 'https://demo.example.test',
          VITE_SUPABASE_PUBLISHABLE_KEY: privateKey,
        },
        true,
      ).config,
    ).toBeNull();
  });
});
