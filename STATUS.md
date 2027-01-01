# Status

chairstand, first version. Checked December 31, 2026. Port 5213.

## Tests
- Unit and API: 104 of 104 pass, on January 1, 2027, with each workspace on its own time zone.
- Browser: 32 of 32 pass in one full run, on laptop and phone size, against a production build, on January 1, 2027. On December 31, with a real video, one test ran out of its 150 seconds on a busy computer, still counting. With a limit of 280 seconds it passed 4 of 4 times, run by itself on both sizes.
- `npm audit`: 0 known problems.
- A backup was restored into an empty folder, and an account in it could sign in and see its classes.

## What must be true
| # | Criterion (full text in `docs/PRODUCT.md`) | State | Proof |
|---|---|---|---|
| 1 | Right in 9 of 10 videos set aside, and better than head peaks | Met, on healthy adults | 28 of 28 against 27 of 28. The lead on plain stands is one video. `study/results/count-set-aside.txt` |
| 2 | Other movements give no stands | Nearly | 44 of 45 videos. One invented stand, a person sitting with their legs partly behind a table. Head peaks: 2 of 45 |
| 3 | Half stands, time ending halfway, arms | Met. A 0 because of the arms says so on every screen, on paper and in the report | `tests/unit/engine.test.ts`, API and browser tests |
| 4 | Spoken count or beep, nothing sent to a voice service | Met in code | Only voices marked as on the device are used, else a beep. Browser tests run all three choices. Nobody has listened on a real phone |
| 5 | No video leaves or is kept | Met | A browser test with a camera watches every request: none to another address, none larger than 400 bytes |
| 6 | A person overrules the camera | Met | Browser test: camera said 0, person wrote 12, the record shows both |
| 7 | Fewer false alarms than "2 or more below last time", at least as many real drops of 3 | Met when the drop comes at once | 4 against 13 in 100, and 98 against 95. When it comes in two steps ours finds 81 and the simple rule 84. Made-up people. `study/results/change.txt` |
| 8 | Two agreements | Met | API and browser tests with an invited instructor |
| 9 | A class of 12 in one sitting | Met | "Next" brings up the next name on the same screen. Browser test |
| 10 | Paper for a member and a funder | Met | The words inside both PDFs were read back. The report has no names and needs at least five people |
| 11 | Accounts, export, deletion, limits | Met | `tests/api/isolation.test.ts`, `hall.test.ts`, `plans.test.ts`, browser test |
| 12 | 360 px, keyboard, no accessibility faults, every choice tested | Met | axe WCAG 2.1 AA on every page, sideways scroll check |

## Not proven
- **No older adult has been counted.** The videos show healthy, mostly young adults in one room. The first thing to do is a test day where a helper counts by eye beside the phone.
- **No phone has been tried.** The counter ran in Chrome on a computer, from a video file and from a video played as a camera. On a slow phone it reads fewer pictures a second. iPhones use another browser engine, not tested.
- The rule for a drop was tested on made-up people, with the spread that two studies report.
- Stripe: tests use a stand-in. No real payment was made.
- Mail: messages go to the outbox. No mail server was tried.
- Docker: the image was built and run on one computer. The health check passed and a real video of 5 stands was counted as 5 in it. It was not deployed anywhere.
- On this busy computer a 23 second video took over a minute to count, because it plays slower when pictures are read slowly. The screen says so. The live camera warns instead when it reads fewer than 4 pictures a second, and then stands can be missed.

## Needs a lawyer
`src/app/(site)/privacy/page.tsx` and `src/app/(site)/terms/page.tsx` are drafts and say so in the code. A count of chair stands with a name may be health data under some state laws. The words "fewer than usual" and "worth a talk" were chosen to stay away from medical claims, and a lawyer should say whether they do.

## The owner must supply
Web address with HTTPS (phones need it for the camera), hosting, mail server, contact address, Stripe keys and three prices ($29, $79 and $199 a month), a lawyer's review, a physical therapist or senior fitness trainer to read the wording, and two or three centers willing to try it.

## Speed
Lighthouse on the production build, on one busy computer. Accessibility, best practices and search: 100 on home, how it works, pricing and method. Performance on desktop: 100 on all four. On mobile it moved between runs: home 85, 99, 100 and 95, how it works 75, 97, 96 and 99, pricing 97, method 97. The low ones came while other heavy work ran on the same computer. The home page sends 239 KB on a phone and 257 KB on a laptop. The body-point program and its model are about 17 MB. They load only when someone opens a test with the camera or a video.

## Choices in the code
- No links for people without an account. `src/product/shares.ts` is empty on purpose.
- No file uploads. A video you choose is read in the browser.
- `@mediapipe/tasks-vision` stays at 0.10.35. Later versions send usage reports to Google.
- The one-leg test is by stopwatch, and the times are shown without an answer, because we know of no good figure for how much they jump.
- Deleting a person also takes their name, tests and notes out of the history.
