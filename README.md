# chairstand

For people who lead fitness classes at senior centers. Stand a phone in the hall. chairstand counts how often each person gets up from a chair in 30 seconds, says the number out loud, and shows who is under their own usual by more than chance explains. It also makes the before and after page a funder asks for.

No video is sent or kept. It doesn't say who is safe to exercise, and it doesn't name an illness.

![A test day, with a made-up class](docs/screenshots/test-day.png)

## Run it
Needs Node 24 or newer.

```sh
npm ci
npm run dev          # http://127.0.0.1:5213
```

The database is made on first start. "Try it with a sample class" on the home page opens two made-up classes without an account. `npm run seed` makes a sample account you can sign in to.

Phones open the camera only on `https://` addresses, or on `localhost`. To try a phone against your own computer, put a proxy with HTTPS in front.

For production: copy `.env.example` to `.env`, fill in what you need, then run `npm run build && npm start`, or `docker compose up --build`. `GET /api/health` answers 200 when the app and database work.

| Without this | What happens |
|---|---|
| `SMTP_URL` | Messages stay in an outbox: `npm run outbox` |
| Stripe keys | Everyone is on the free trial, and no payment page is shown |
| `CONTACT_EMAIL` | Messages from the contact page go to the outbox |

## Tests
```sh
npm run typecheck
npm test                       # engine, API, isolation between centers
npx playwright install chromium
npm run test:e2e               # laptop and phone, with accessibility checks. PW_CHANNEL=chrome uses installed Chrome
node study/change.ts           # how often "fewer than usual" is right, on made-up people
```

To test the camera counter with a film of your own: `STAND_VIDEO=/path/film.mp4 STAND_COUNT=5 npm run test:e2e -- -g "a video"`.

## How well does it count?
Measured on videos of 27 people that were set aside before the counter was written, and scored once. The stands were counted by eye first.

| Way of counting | Standing up: videos exactly right | Other movements: videos left at 0 |
|---|---|---|
| chairstand | 28 of 28 | 44 of 45 |
| Peaks of the head's height | 27 of 28 | 2 of 45 |
| Angle of the knee | 16 of 28 | 45 of 45 |

On plain stands, following the head is nearly as good. It breaks down when people do something else. **These were healthy adults, not older people. Nobody has measured it on older adults yet.** Method, sources and limits: `study/README.md`.

A drop is judged against the person's own last tests. On 20,000 made-up people with the wobble that studies report, chairstand calls a drop for 4 in 100 who did not change ("two fewer than last time": 13), and finds 98 in 100 who lost three stands (95). When the loss comes in two steps it finds slightly fewer, 81 against 84.

## Where things are
| Folder | What |
|---|---|
| `src/engine` | Counting from body points, the rules of the test, who is under their usual, the report. Plain TypeScript, no framework |
| `src/product`, `src/client`, `src/app` | Screens and API. `src/client/eye.ts` runs the body-point model in the browser |
| `src/server` | Accounts, centers, plans, mail |
| `public/pose` | The body-point model, served from your own address |
| `migrations` | Database changes, run on start |
| `study` | How the counter and the rule for a drop were measured |
| `brand` | Logo and colours |

## Backup and restore
`npm run backup` copies the database, files and secret to `backups/<time>`. It is safe while the app runs. To restore, stop the app, put those files in `DATA_DIR`, and start it again. Test a restore before you have customers.

See `STATUS.md` for what is proven and what isn't, `docs/PRODUCT.md`, `docs/MARKET.md` and `DATA_LICENSES.md`.

## Licence

Copyright (c) 2026 Ahmad Kashif. AGPL-3.0, see `LICENSE`: if you host a changed version for others, you must share your changes. The body-point model, fonts and packages by others keep their own licences, listed in `DATA_LICENSES.md`.
