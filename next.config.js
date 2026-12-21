/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Derive the API origin (scheme://host[:port]) from NEXT_PUBLIC_API_URL so the
 * CSP connect-src can allow it. NEXT_PUBLIC_API_URL usually includes a path
 * (e.g. https://api.example.com/api/), but connect-src wants only the origin.
 * If it's unset (local dev), fall back to the Django dev server origin.
 */
function apiOrigin() {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  try {
    if (configured) return new URL(configured).origin;
  } catch {
    /* malformed env — fall through to the dev default */
  }
  return 'http://127.0.0.1:8000';
}

const API_ORIGIN = apiOrigin();

/**
 * Content-Security-Policy.
 *
 * NOTE ON script-src 'unsafe-inline': the Next.js App Router injects inline
 * bootstrap/streaming scripts on every SSR response. A per-request nonce is the
 * correct way to allow only those scripts, but nonces must be generated per
 * request in middleware — they cannot be expressed in a static next.config
 * header. Until a nonce-based CSP is wired through middleware.ts (tracked as a
 * follow-up), 'unsafe-inline' is required here or the app fails to hydrate.
 * Every other directive is still locked down (default-src 'self', object-src
 * 'none', base-uri 'self', frame-ancestors 'none', scoped connect/frame-src).
 */
function contentSecurityPolicy() {
  const scriptSrc = ["'self'", "'unsafe-inline'", 'https://js.stripe.com'];
  // next dev uses eval for HMR / source maps; production does not need it.
  if (isDev) scriptSrc.push("'unsafe-eval'");

  const connectSrc = ["'self'", API_ORIGIN, 'https://api.stripe.com'];
  if (isDev) {
    // HMR websocket + plain-http localhost API during development.
    connectSrc.push('ws:', 'http://127.0.0.1:8000', 'http://localhost:8000');
  }
  const connectSrcUnique = [...new Set(connectSrc)];

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src ${connectSrcUnique.join(' ')}`,
    // Stripe.js mounts iframes from these origins even in redirect mode.
    'frame-src https://js.stripe.com https://hooks.stripe.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  // Force https for all sub-requests in production only (would break the plain
  // http localhost API in dev).
  if (!isDev) directives.push('upgrade-insecure-requests');

  return directives.join('; ');
}

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy() },
  // Clickjacking protection (CSP frame-ancestors covers modern browsers; XFO
  // covers older ones).
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    // Disable powerful features this app never uses; allow payment on self for
    // Stripe.js. browsing-topics is opted out explicitly.
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(self)',
  },
  // Enforce HTTPS. Harmless over http (browsers ignore it there), so it can be
  // sent in all environments.
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
];

const nextConfig = {
  images: { unoptimized: true },
  // Don't advertise the framework/version.
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Apply the security headers to every route.
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

module.exports = nextConfig;
