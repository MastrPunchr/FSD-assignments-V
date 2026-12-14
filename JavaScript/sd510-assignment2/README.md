# SD 510 Assignment 2: AJAX, DOM, and Networking

You will finish **Campus Events**, a Vite + TypeScript web app where students sign in, see upcoming
campus events and book seats. It talks to a local server that works like the APIs you used in Units 2 and 3.
You will fetch and check data, send data with authentication, build the page with the DOM, use Axios,
fix a CORS problem with the Vite proxy, and find bugs with the Network tab.

Full instructions and the grading scheme are on the Assignment 2 page in D2L.

## Setup (once)

```bash
node --version   # v22.18 or newer (v24 is fine)
npm install
```

Turn on **File > Auto Save** in VS Code. The tests and the compiler read files from disk,
so unsaved changes are invisible to them.

## Running the app

You need two terminals, both in this folder:

| Terminal | Command | What it does |
| -------- | ------- | ------------ |
| 1 | `npm run server` | Starts the Campus Events server on http://localhost:4000. Every request it gets is printed here. |
| 2 | `npm run dev` | Starts Vite. Open http://localhost:5173 (Campus Events) and http://localhost:5173/organizer.html (Organizer page). |

Sign in with `student@mitt.ca` and the password `sd510`. Other accounts: `alex@mitt.ca`, `jordan@mitt.ca`,
`priya@mitt.ca`, all with the password `sd510`. The server's data resets every time you restart it.

Until you finish Part 5 the page cannot reach the server: the browser blocks it (CORS). That is expected.
Parts 1 to 4 are checked by the tests, which do not need the browser.

## Commands

| Command | What it does | What you see before you start |
| ------- | ------------ | ----------------------------- |
| `npm test` | Runs every self-check test in `test/`. | 4 passing, 42 failing |
| `node --test test/part1.test.ts` | Runs the tests for one part (change the number). | |
| `npm run typecheck` | Runs the TypeScript compiler. No output means no type errors. | No errors |

## Files

| File | What to do |
| ---- | ---------- |
| `src/types.ts` | **Read it, do not change it.** The types the server sends. |
| `src/config.ts` | Where the app sends its requests. You change `API_ORIGIN` in Part 5. |
| `src/part1-fetch.ts` | Part 1: `fetch`, `response.ok`, type guards (Unit 2, Lesson 2) |
| `src/part2-auth.ts` | Part 2: sending data, API key and Bearer token (Unit 2, Lesson 3) |
| `src/part3-dom.ts` | Part 3: building and updating the page (Unit 2, Lesson 4) |
| `src/part4-axios.ts` | Part 4: Axios with typed responses (Unit 3, Lesson 2) |
| `vite.config.ts` | Part 5: the Vite proxy (Unit 3, Lesson 3) |
| `src/part6-organizer-api.ts` | Part 6: four bugs to find with the Network tab and fix (Unit 3, Lesson 1) |
| `REPORT.md` and `screenshots/` | Parts 5 and 6: your answers and screenshots |
| `index.html`, `organizer.html`, `src/main.ts`, `src/organizer.ts`, `src/style.css` | The pages. You do not need to change them. |
| `server/` | The Campus Events server. Do not change it. Its first comment lists every endpoint. |
| `test/` | Self-check tests. **Do not change these files.** |

Each function's comment is its specification. Replace `throw new Error('Not implemented');`
with your code. Do not change any function's name, parameters or return type.

## Rules

- Do not change `src/types.ts`, `server/`, the pages, or anything in `test/`.
- Do not use `any`, type assertions (`as`), `@ts-ignore` or `@ts-expect-error` anywhere in `src/`.
- Parts 1, 2 and 6 use `fetch`. Part 4 uses Axios. Part 3 builds elements with `createElement` and
  `textContent`, never `innerHTML`.
- `npm run typecheck` must report no errors when you submit.

The self-check tests are not the full grading tests. Your instructor also runs tests with
other data, so write each function to follow its comment, not only to match the examples.

## Submitting

1. Check that `REPORT.md` is filled in and the six screenshots are in `screenshots/`.
2. Delete the `node_modules` folder (it is large and is recreated by `npm install`).
3. Zip the whole project folder.
4. Upload the zip to the Assignment 2 submission folder in D2L.
