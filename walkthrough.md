# Security Summary

**Reviewed Files:** 66 source, configuration, and rules files across `src/`, `server.ts`, `firestore.rules`, `.env.example`, and root config files.  
**Scan Scope:** Secret exposure & `.gitignore` coverage, Express API authentication & CORS configuration, client URL/HTML sanitization, Firestore Security Rules validation, and dependency vulnerability audit.

## Issues Resolved

| Risk Area | File(s) | Status | Resolution & Action |
| :--- | :--- | :--- | :--- |
| **Exposed Firebase Web API Key in Git Commit** | `firebase-applet-config.json`, `.gitignore` | **Fixed locally / Needs external follow-up** | Added `firebase-applet-config.json`, `firebase_applet_config.xml`, `.firebase/`, Firebase debug logs, and service-account key patterns (`*-firebase-adminsdk-*.json`, `serviceAccount*.json`) to `.gitignore`. Kept `firebase-applet-config.json` on disk for local AI Studio runtime/rules deployment (`src/firebase.ts` also supports `VITE_FIREBASE_*` env vars). **External action required:** restrict or rotate the exposed `AIzaSy...` Web API key in Google Cloud Console (`elated-student-fsjh2`) and scrub `firebase-applet-config.json` from commit `227091ed` in your remote Git history. |
| **Permissive Cross-Origin Wildcard (`*.run.app`)** | `server.ts` | **Fixed** | Replaced `origin.endsWith('.run.app')` with a request-aware CORS delegate that permits only explicitly configured origins (`allowedOriginSet`) or exact same-host requests (`new URL(origin).host === req.get('host')`). |
| **Internal Error Detail Exposure in API Response** | `server.ts` | **Fixed** | Replaced raw `err.message` in the `/api/generate-quiz` HTTP 500 response with a generic client-safe message (`'Failed to generate quiz. Please try again.'`), keeping detailed errors in server logs only. |
| **Unvalidated Selected/External GIF URL Sink** | `src/components/GifPicker.tsx` | **Fixed** | Applied `sanitizeHttpUrl(...)` to Giphy API media responses, thumbnail `<img>` sources, and the `selectedUrl` preview/link (`<a>` is only rendered for validated `http://` or `https://` URLs; invalid protocols display an inline validation notice). |
| **Secret Scanning & Key Management Documentation** | `README.md` | **Fixed** | Documented that both `.env` and `firebase-applet-config.json` are gitignored and added guidance for applying HTTP referrer and API restrictions in Google Cloud Console. |

---

## Safeguards Verified

| Control | Location | Verification Result |
| :--- | :--- | :--- |
| **No Hardcoded Gemini / OAuth / Service Account Secrets** | `src/`, `server.ts`, `.env.example` | Regex secret scan across all tracked source files found zero hardcoded `GEMINI_API_KEY` values, private keys, or `sk-` / `ghp_` / `xox` tokens. Server `GEMINI_API_KEY` is read exclusively from environment variables (`process.env.GEMINI_API_KEY`). |
| **Firebase ID Token & Daily Quota Enforcement** | `server.ts` (`/api/generate-quiz`) | Requires `Authorization: Bearer <idToken>`, verifies the token via `firebase-admin` `verifyIdToken`, enforces a 10-quiz/day Firestore quota (`users/{uid}/quizQuota/{dateKey}`), caps `topic` (200 chars) and `contentText` (4000 chars), and validates Gemini JSON output schema. |
| **Safe Markdown & Link Rendering** | `src/components/SafeMarkdown.tsx`, `src/components/FeedPage.tsx`, `src/components/ContactPage.tsx` | No `dangerouslySetInnerHTML`, `innerHTML`, or `eval` usage anywhere in `src/`. All user-supplied post media URLs, external links, Markdown links, and `VITE_FEEDBACK_FORM_URL` pass through `sanitizeHttpUrl(...)`. |
| **Firestore Access Control & Schema Rules** | `firestore.rules` | Default-deny fallback; owner-scoped writes on `users/{uid}`, `notes`, `bookmarks`, `quizAttempts`, and `quizQuota`; atomic counter validation on `likesCount`, `commentsCount`, and `reportCount`; admin-gated `isOfficial` flags. Passed `npx eslint firestore.rules` with zero errors. |
| **Dependency Vulnerability Check (`bun audit`)** | `package.json`, `bun.lock` | `bun audit` reported 35 transitive/dev advisories (including `express` v4 sub-dependencies, `vite` dev server/PWA build tooling, `firebase-admin` gRPC transport, and `@google/genai` `ws` dependency). Left major versions pinned (`express@4.x`, `vite@6.x`) to preserve routing and PWA compatibility; review non-breaking lockfile updates during your next scheduled maintenance window. |

---

## PoC Verification

### 1. Secret Scan Across Workspace
- **Check:** Searched all files under `src/`, `server.ts`, `.env.example`, and root config files for Google API key prefixes (`AIza...`), PEM private keys (`BEGIN ... PRIVATE KEY`), OpenAI/Stripe tokens (`sk-`), GitHub tokens (`ghp_`), and Slack tokens (`xox`).
- **Observed Outcome:** Only `.env` (already ignored via `.env*` in `.gitignore`) and `firebase-applet-config.json` (line 4, Web API key for `elated-student-fsjh2`) matched `AIza...`. Zero matches existed in `src/`, `server.ts`, or `.env.example`.
- **Note on Firebase Web API Key Risk:** Firebase web `apiKey` values identify the Firebase project in browsers and do not bypass `firestore.rules`. However, if the key in `elated-student-fsjh2` has no API restrictions and paid APIs (such as the Generative Language API) are enabled on the same Google Cloud project, the exposed key could be abused against those APIs. Restricting or rotating it in Google Cloud Console closes that risk.

### 2. CORS Origin Spoofing via Arbitrary `.run.app` Host (`server.ts`)
- **Pre-fix Path:** A third-party Cloud Run app (e.g., `https://attacker-app.run.app`) sent a `POST /api/generate-quiz` preflight or request with `Origin: https://attacker-app.run.app` to this backend. Because `origin.endsWith('.run.app')` matched unconditionally, Express returned `Access-Control-Allow-Origin: https://attacker-app.run.app`.
- **Post-fix Path:** `cors<express.Request>` inspects `req.headers.origin` against `allowedOriginSet` and parses `new URL(origin).host` against `req.get('host')`. `https://attacker-app.run.app` is neither in `allowedOriginSet` nor equal to the server's `Host` header, so the middleware rejects it with `'Origin not allowed by CORS'`. Same-host requests deployed on Cloud Run continue to pass.

### 3. JavaScript URI Injection via `GifPicker` Preview Link (`src/components/GifPicker.tsx`)
- **Pre-fix Path:** When a user typed `javascript:alert(1)` into the media URL field passed down as `selectedUrl`, `GifPicker` rendered `<a href="javascript:alert(1)">` directly in the selection footer. Clicking the external link icon executed the script URI.
- **Post-fix Path:** `GifPicker` computes `const safeSelectedUrl = sanitizeHttpUrl(selectedUrl)`. Because `javascript:` fails the `http:`/`https:` protocol check, `safeSelectedUrl` evaluates to `undefined`: the `<a href>` link is omitted from the DOM and the status line displays `Invalid GIF URL (must start with https:// or http://)`.
