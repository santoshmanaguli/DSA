# DSA
learning DSA -

## Interview labs

Live at https://dsa-memory-lab.vercel.app

104 problems with 263 solutions, from brute force to best, in Java, JavaScript, TypeScript and C#. Step line by line and watch the call stack, the heap and the cost of every line, or paste your own code in any of the four languages. The memory view follows each language's own layout.

The editor is live: the code runs while you type, the memory view follows the cursor, and a summary shows the work, the peak memory and the growth.

It is a static site with no build step. Open it with any static server, for example `npx serve .`

| File | What it holds |
| --- | --- |
| `engine.js` | Java parser and interpreter that records memory after every step |
| `lessons.js`, `roadmap.js` | The problems, explanations and roadmap order |
| `ways.js` | The other solutions of each problem, slowest first |
| `translate.js`, `bangs.js` | Turns the Java into JavaScript, TypeScript and C#, line by line |
| `csharp.js` | C# parser and interpreter, for pasted C# |
| `jsengine.js` | Runs pasted JavaScript and TypeScript in a Web Worker and records memory |
| `vendor.js` | acorn and sucrase (both MIT), bundled. Loaded only for pasted JavaScript and TypeScript |
| `bigo.js` | The page about time and space complexity |
| `hashing.js` | The page about arrays, Map, Set and the four patterns |
| `labworker.js` | Runs the growth lab in a background thread |
| `app.js` | The page: code panel, memory drawing, growth lab, quiz |
| `sans.woff2`, `mono.woff2` | Schibsted Grotesk and JetBrains Mono (both SIL Open Font License) |

Addresses are simulated. Object sizes follow a 64-bit HotSpot JVM, Node.js 22 (64-bit V8) and 64-bit .NET 8.

### Backend

Vercel functions in `api/`, shared code in `lib/`, Postgres (Neon) for data, GitHub for sign-in. The site works without it: then progress stays in the browser.

| Address | Work |
|---|---|
| `GET /api/leetcode?u=name` | public LeetCode numbers, cached for 30 minutes |
| `GET /api/login`, `GET /api/callback`, `POST /api/logout` | sign in with GitHub, sign out |
| `GET`, `PATCH`, `DELETE /api/me` | your data, your settings, delete your account |
| `POST /api/event` | one practice event. The server sets the date |
| `POST /api/verify` | confirms that a LeetCode account is yours |
| `GET /api/profile?u=name` | a shared page, only if its owner turned it on |

Accounts switch on when these settings exist in Vercel: `DATABASE_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`. The tables (see `db/schema.sql`) are made on the first request.

`npm test` runs the backend tests with an in-memory Postgres. Run `npm run topics` after you change the list of problems.
