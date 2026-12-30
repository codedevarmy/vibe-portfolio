import {
  appendResponseHeader,
  getCookies,
  getRequestHeaders,
} from '@tanstack/react-start/server';

const DEFAULT_AUTH_COOKIE_NAMES = [
  'better-auth.session_token',
  '__Secure-better-auth.session_token',
  '__Host-better-auth.session_token',
  'better-auth.session_data',
  '__Secure-better-auth.session_data',
  'better-auth.dont_remember',
  '__Secure-better-auth.dont_remember',
];

function isBetterAuthCookie(name: string): boolean {
  return (
    name.startsWith('better-auth.') ||
    name.startsWith('__Secure-better-auth.') ||
    name.startsWith('__Host-better-auth.')
  );
}

/**
 * Returns true if the incoming request contains any Better Auth cookies.
 */
export function hasBetterAuthCookies(): boolean {
  const cookies = getCookies();
  return Object.keys(cookies).some(isBetterAuthCookie);
}

/**
 * Expires all stale Better Auth cookies from the browser by emitting Set-Cookie
 * headers for both HTTPS iframe (`Secure; SameSite=None; Partitioned`) and HTTP
 * (`SameSite=Lax`) cookie attribute variants.
 */
export function clearStaleAuthCookies(): string[] {
  const existingCookies = Object.keys(getCookies()).filter(isBetterAuthCookie);
  const namesToClear = Array.from(
    new Set([...DEFAULT_AUTH_COOKIE_NAMES, ...existingCookies])
  );

  const headers = getRequestHeaders();
  const forwardedProto = headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const appUrlIsHttps = process.env.APP_URL?.trim().startsWith('https://') ?? false;
  const authUrlIsHttps = process.env.BETTER_AUTH_URL?.trim().startsWith('https://') ?? false;
  const shouldEmitSecure =
    forwardedProto === 'https' || appUrlIsHttps || authUrlIsHttps;

  const cleared: string[] = [];

  for (const name of namesToClear) {
    const expiredBase = `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly`;

    if (name.startsWith('__Host-')) {
      appendResponseHeader(
        'Set-Cookie',
        `${expiredBase}; Secure; SameSite=None; Partitioned`
      );
      appendResponseHeader('Set-Cookie', `${expiredBase}; Secure; SameSite=Lax`);
    } else if (name.startsWith('__Secure-')) {
      appendResponseHeader(
        'Set-Cookie',
        `${expiredBase}; Secure; SameSite=None; Partitioned`
      );
      appendResponseHeader('Set-Cookie', `${expiredBase}; Secure; SameSite=Lax`);
    } else {
      appendResponseHeader('Set-Cookie', `${expiredBase}; SameSite=Lax`);
      if (shouldEmitSecure) {
        appendResponseHeader(
          'Set-Cookie',
          `${expiredBase}; Secure; SameSite=None; Partitioned`
        );
      }
    }

    cleared.push(name);
  }

  return cleared;
}
