// Coming soon gate for the whole site (www, /naughtylist, /disclosed-alternatives
// and the originator subdomain).
//
// Every page sits behind a username and password while the site is a work in
// progress. Visitors who are not signed in get the coming soon page with a
// login form. Signing in sets a cookie that lasts 30 days.
//
// The credentials are not in the code. They live in two Vercel environment
// variables on the billionbarcodes.org project:
//   SITE_USERNAME  the username (an email address, compared case-insensitively)
//   SITE_PASSWORD  the password
// Changing SITE_PASSWORD signs everyone out. If either is missing, the site
// stays locked.
//
// To open the site to the public, delete this file.

const COOKIE = 'bb_access';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const LOGIN_PATH = '/__access/login';
const LOGOUT_PATH = '/__access/logout';

export const config = {
  // Everything except the few files the coming soon page itself uses.
  matcher: [
    '/((?!favicon\\.png$|favicon-32\\.png$|apple-touch-icon\\.png$|fonts/).*)',
  ],
};

export default async function middleware(request) {
  const url = new URL(request.url);
  const username = (process.env.SITE_USERNAME || '').trim();
  const password = process.env.SITE_PASSWORD || '';

  if (!username || !password) {
    return page({ status: 503, error: 'The site is locked while we finish setting it up.' });
  }

  if (url.pathname === LOGOUT_PATH) {
    return redirect('/', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
  }

  if (url.pathname === LOGIN_PATH) {
    if (request.method !== 'POST') return redirect('/');
    const form = await request.formData().catch(() => null);
    const next = safeNext(form?.get('next'));
    const givenUser = String(form?.get('username') || '').trim().toLowerCase();
    const givenPass = String(form?.get('password') || '');

    const userOk = await sameText(givenUser, username.toLowerCase());
    const passOk = await sameText(givenPass, password);
    if (!(userOk && passOk)) {
      return page({ status: 401, next, error: 'That username or password is not right.', username: givenUser });
    }

    const token = await sign(username.toLowerCase(), password);
    return redirect(
      next,
      `${COOKIE}=${token}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
    );
  }

  const cookie = readCookie(request.headers.get('cookie'), COOKIE);
  if (cookie && (await sameText(cookie, await sign(username.toLowerCase(), password)))) {
    // Signed in: let the request through to the site.
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  return page({ status: 401, next: url.pathname + url.search });
}

// ---------- helpers ----------

async function sign(user, password) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`billion-barcodes-access:v1:${user}`));
  return base64url(new Uint8Array(mac));
}

// Compares two strings without leaking where they differ, by hashing both first.
async function sameText(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function base64url(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function readCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

// Only allow redirects back to a path on this site.
function safeNext(value) {
  const v = typeof value === 'string' ? value : '';
  if (!v.startsWith('/') || v.startsWith('//') || v.startsWith('/\\') || v.startsWith('/__access')) return '/';
  return v;
}

function redirect(location, setCookie) {
  const headers = { Location: location, 'Cache-Control': 'no-store' };
  if (setCookie) headers['Set-Cookie'] = setCookie;
  return new Response(null, { status: 303, headers });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function page({ status = 401, next = '/', error = '', username = '' } = {}) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Billion Barcodes · Coming soon</title>
  <meta property="og:title" content="Billion Barcodes · Coming soon">
  <meta property="og:site_name" content="Billion Barcodes">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap" rel="stylesheet">
  <style>
    @font-face { font-family: 'Coco Gothic'; src: url(/fonts/Coco-Gothic-Bold.ttf) format('truetype'); font-weight: 700; font-display: swap; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body { margin: 0; height: 100%; }
    body {
      font-family: 'DM Sans', system-ui, sans-serif;
      background: radial-gradient(1200px 600px at 50% -10%, #12332D 0%, #0B2420 60%) #0B2420;
      color: #FAF9F5;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-height: 100vh; padding: 32px 20px;
    }
    .logo { font-family: 'Coco Gothic', 'DM Sans', sans-serif; font-weight: 700; font-size: 30px; color: #fff; text-align: center; margin: 0 0 40px; letter-spacing: -0.01em; }
    .logo span { color: #58FFCE; }
    .card {
      width: 100%; max-width: 400px; background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.10); border-radius: 20px; padding: 36px 32px;
    }
    .tag {
      display: inline-block; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
      color: #0B2420; background: #58FFCE; border-radius: 999px; padding: 6px 12px; margin-bottom: 18px;
    }
    h1 { font-family: 'Coco Gothic', 'DM Sans', sans-serif; font-size: 30px; line-height: 1.15; margin: 0 0 10px; font-weight: 700; color: #fff; }
    p.lead { margin: 0 0 28px; color: #B5CDC7; line-height: 1.5; font-size: 16px; }
    label { display: block; font-size: 14px; font-weight: 500; margin: 0 0 6px; color: #D3E4DF; }
    input {
      width: 100%; font: inherit; font-size: 16px; color: #fff; background: #071A17;
      border: 1px solid #2C5A51; border-radius: 12px; padding: 12px 14px; margin: 0 0 18px; outline: none;
    }
    input:focus { border-color: #58FFCE; box-shadow: 0 0 0 3px rgba(88,255,206,0.18); }
    button {
      width: 100%; font: inherit; font-size: 16px; font-weight: 700; color: #0B2420; background: #58FFCE;
      border: 0; border-radius: 12px; padding: 14px; cursor: pointer; margin-top: 4px;
    }
    button:hover { filter: brightness(1.05); }
    .error {
      background: rgba(255,99,116,0.12); border: 1px solid rgba(255,99,116,0.45); color: #FFB3BC;
      border-radius: 12px; padding: 10px 14px; font-size: 14px; margin: 0 0 18px;
    }
    footer { margin-top: 28px; font-size: 13px; color: #4F7A71; text-align: center; }
  </style>
</head>
<body>
  <main>
    <div class="logo">Billion <span>Barcodes</span></div>
    <div class="card">
      <span class="tag">Coming soon</span>
      <h1>Something good is on its way.</h1>
      <p class="lead">Billion Barcodes is still being built. If you've been given access, sign in to take a look.</p>
      ${error ? `<div class="error" role="alert">${escapeHtml(error)}</div>` : ''}
      <form method="post" action="${LOGIN_PATH}">
        <input type="hidden" name="next" value="${escapeHtml(next)}">
        <label for="username">Username</label>
        <input id="username" name="username" type="email" autocomplete="username" required value="${escapeHtml(username)}"${username ? '' : ' autofocus'}>
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required${username ? ' autofocus' : ''}>
        <button type="submit">Sign in</button>
      </form>
    </div>
    <footer>&copy; Billion Barcodes</footer>
  </main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
