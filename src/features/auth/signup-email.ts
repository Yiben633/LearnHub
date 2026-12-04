import { z } from 'zod';

export const emailCooldownMs = 60_000;
const storageKey = 'learnhub:signup-email';
const requestSchema = z.object({
  email: z.email(),
  requestedAt: z.number().finite(),
});
type SignupEmail = z.infer<typeof requestSchema>;
let fallback: SignupEmail | null = null;

export function rememberSignupEmail(email: string | null) {
  const request = email ? { email, requestedAt: Date.now() } : null;
  fallback = request;
  try {
    if (request) sessionStorage.setItem(storageKey, JSON.stringify(request));
    else sessionStorage.removeItem(storageKey);
  } catch {
    // The email remains available during the current SPA session.
  }
  return request;
}

export function readSignupEmail() {
  let request = fallback;
  try {
    const stored = sessionStorage.getItem(storageKey);
    request = stored
      ? (requestSchema.safeParse(JSON.parse(stored)).data ?? null)
      : null;
  } catch {
    // Storage can be unavailable in a restricted browser.
  }
  if (request && Date.now() - request.requestedAt > 86_400_000) {
    return rememberSignupEmail(null);
  }
  return request;
}

export function maskSignupEmail(email: string) {
  return `${email.slice(0, 1)}***${email.slice(email.lastIndexOf('@'))}`;
}
