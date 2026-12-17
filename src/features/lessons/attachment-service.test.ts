import { describe, expect, it } from 'vitest';

import { validateSignedAttachment } from './attachment-service';
import { safeHttpsUrl } from './lesson-resources';

it('preserves documentation anchors and rejects oversized or unsafe links', () => {
  const url = 'https://react.dev/learn#components';
  expect(safeHttpsUrl(url)).toBe(url);
  expect(safeHttpsUrl('https://example.org/' + 'a'.repeat(2048))).toBeNull();
  expect(safeHttpsUrl('https://user:secret@example.org')).toBeNull();
  expect(safeHttpsUrl('data:text/plain,test')).toBeNull();
});

const path =
  '50000000-0000-4000-8000-000000000001/50000000-0000-4000-8000-000000000002/50000000-0000-4000-8000-000000000003.pdf';
const base = `https://api.example.test/storage/v1/object/sign/lesson-files/${path}`;

describe('signed lesson attachments', () => {
  it('accepts only a tokenized URL for the exact private object', () => {
    expect(
      validateSignedAttachment(
        `${base}?token=synthetic`,
        'https://api.example.test',
        path,
      ),
    ).toBe(`${base}?token=synthetic`);
    expect(() =>
      validateSignedAttachment(base, 'https://api.example.test', path),
    ).toThrow();
    expect(() =>
      validateSignedAttachment(
        `${base.replace('lesson-files', 'public')}?token=synthetic`,
        'https://api.example.test',
        path,
      ),
    ).toThrow();
    expect(() =>
      validateSignedAttachment(
        `${base}?token=synthetic`,
        'https://other.test',
        path,
      ),
    ).toThrow();
  });
});
