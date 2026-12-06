import test from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config.mjs";

test("disables the powered-by header", () => {
  assert.equal(nextConfig.poweredByHeader, false);
});

test("applies frame, referrer, MIME, and CSP headers globally", async () => {
  const headerRule = (await nextConfig.headers())[0];
  const headers = Object.fromEntries(headerRule.headers.map((h) => [h.key, h.value]));
  assert.equal(headers["X-Frame-Options"], "DENY");
  assert.equal(headers["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(headers["X-Content-Type-Options"], "nosniff");
  assert.match(headers["Content-Security-Policy"], /default-src 'self'/);
  assert.match(headers["Content-Security-Policy"], /frame-ancestors 'none'/);
  assert.match(headers["Content-Security-Policy"], /object-src 'none'/);
});
