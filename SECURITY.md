# CapitalFlow security notes

## Browser security headers (`vercel.json`)

| Header | Value | Purpose |
|---|---|---|
| Content-Security-Policy | `default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` | Only code from this site may run; injected scripts are blocked |
| X-Frame-Options | `DENY` | Other sites cannot embed the app in a frame |
| X-Content-Type-Options | `nosniff` | Browsers must respect declared file types |
| Referrer-Policy | `strict-origin-when-cross-origin` | Other sites only see the origin, not full page addresses |
| Permissions-Policy | camera, microphone, geolocation, payment, usb and similar features disabled | The app cannot use these browser features |

Fonts are bundled with the app (no Google Fonts), and the build writes fonts as real files rather than
`data:` URIs, so the policy needs no third-party sources. `style-src-attr 'unsafe-inline'` is needed only
for React `style={{ ... }}` attributes; stylesheets themselves stay restricted to this site.

### Testing or relaxing the policy

To test a change without enforcing it, rename the header key in `vercel.json` to
`Content-Security-Policy-Report-Only`, deploy a preview, then look for "Content Security Policy"
messages in the browser console. If something legitimate is blocked, the message names the directive.
To roll back, remove the Content-Security-Policy block and redeploy.

If you add a backend or API, add its address to `connect-src`. If you add images from another site,
add that site to `img-src`.

## Sign-in and data (current demo state)

- Visitors must sign in before reaching any workspace page. The signed-in state lasts for the browser tab
  and is cleared by Sign out.
- The sign-in itself is a demo: it accepts any email and password, and every user is the organisation owner.
- All records are stored in the visitor's own browser (localStorage). Nothing is stored on a server, and the
  server returns no private data. Demo seed data is inside the public JavaScript bundle.
- Do not enter real client or financial data until real authentication, per-user permissions and a
  secured database exist.

## Caching and CORS

- `index.html` is served with `public, max-age=0, must-revalidate`, so browsers re-check it each visit.
- Files in `/assets/` have content hashes in their names and are cached for a year.
- Vercel adds `Access-Control-Allow-Origin: *` to public static files. This exposes only the public app bundle.
  When an API is added, restrict allowed origins, never combine a wildcard with credentials, and send
  `Cache-Control: no-store` on responses that contain private data.

## Links entered by users

Funder website addresses are only turned into links when they are http or https. Values such as
`javascript:...` are shown as plain text.
