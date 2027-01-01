import { existsSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { checkPage, lastMail, linkIn, newEmail, openMenu, password, signIn, signUp } from "./helpers";

// Each run has its own address, so the sign-up limit does not stop the tests.
test.beforeEach(async ({ context }, info) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.1.${info.workerIndex}.${info.parallelIndex + info.testId.charCodeAt(0) + info.testId.charCodeAt(5)}` });
});

/** The browser's day, some weeks back. */
const ago = (weeks: number) => new Date(Date.now() - weeks * 604800_000).toLocaleDateString("en-CA");
function watch(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
}
async function sample(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Try it with a sample class" }).click();
  await page.waitForURL("**/app");
}
async function openClass(page: Page, name = "Tuesday strength") {
  await page.goto("/app"); await page.getByRole("link", { name, exact: true }).click(); await page.waitForURL("**/classes/*");
}
/** Types in one count on a chosen day. */
async function typeIn(page: Page, who: string, day: string, n: number) {
  const more = page.getByRole("button", { name: `Another test for ${who}` });
  if (await more.isVisible()) await more.click(); else await page.getByRole("button", { name: new RegExp(`^${who}`) }).click();
  await page.getByLabel("Type it in").check();
  await page.getByLabel("Day of the test").fill(day);
  await page.getByLabel("Full stands in 30 seconds").fill(String(n));
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".stage .told")).toBeVisible();
}

test("an instructor's year: class, four test days, a drop, a talk, a page", async ({ page }) => {
  const errors = watch(page);
  await signUp(page);
  await page.getByRole("link", { name: "Add your first class" }).click();
  await page.getByLabel("Name of the class").fill("Monday chairs");
  await page.getByLabel("When and where").fill("Mondays at 9");
  await page.getByRole("button", { name: "Add class" }).click();
  await expect(page.getByRole("heading", { name: "Monday chairs", level: 1 })).toBeVisible();
  await page.getByLabel("Names, one on each line").fill("Nell R.\nTomas V.");
  await page.getByRole("button", { name: "Add these people" }).click();
  await expect(page.getByRole("button", { name: /^Nell R\./ })).toBeVisible();

  // Nobody is on camera before they said yes.
  await page.getByRole("button", { name: /^Nell R\./ }).click();
  await expect(page.getByText("Nell R. hasn't agreed to the camera.")).toBeVisible();
  for (const [w, n] of [[39, 13], [26, 14], [13, 13]] as const) await typeIn(page, "Nell R", ago(w), n);
  await expect(page.locator(".stage .told")).toContainText("About as usual");
  await typeIn(page, "Nell R", ago(0), 9);
  await expect(page.locator(".stage .told")).toContainText("9 stands, 4 under their usual 13.");
  await checkPage(page);
  await page.getByRole("button", { name: "Next: Tomas V." }).click();
  await expect(page.getByRole("region", { name: "Test for Tomas V." })).toBeVisible();

  await page.goto("/app");
  await expect(page.getByRole("heading", { name: "To talk with 1" })).toBeVisible();
  await page.getByRole("link", { name: "Nell R." }).click();
  await page.getByLabel("What was said or done").fill("Shoulder was sore. Test again next month.");
  await page.getByRole("button", { name: "Write it down" }).click();
  await expect(page.locator(".lines")).toContainText("Shoulder was sore.");
  await checkPage(page);

  // A slip of the finger is put right, and arms make a test 0.
  await page.getByRole("button", { name: /^Edit the test of/ }).last().click();
  await page.getByLabel("Stands", { exact: true }).fill("12");
  await page.locator("table").getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator("tbody tr").last()).toContainText("12");
  await page.goto("/app");
  await expect(page.getByText("Already talked with: Nell R.")).toBeVisible();

  await page.getByRole("link", { name: "Nell R." }).click();
  await page.getByRole("link", { name: "A page for Nell R." }).click(); await page.waitForURL("**/paper");
  await expect(page.locator("article")).toContainText("That is 4 fewer than your own usual, 13.");
  await expect(page.locator("article")).toContainText("This is a count, not a medical test.");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden(); await expect(page.locator("article")).toBeVisible();
  expect(errors).toEqual([]);
});

test("counting by tapping, with every sound", async ({ page }) => {
  test.setTimeout(150_000);
  const errors = watch(page);
  await sample(page); await openClass(page);
  for (const [i, sound] of ["Say the count", "Beep", "Silent"].entries()) {
    await page.getByRole("button", { name: new RegExp(`^${["Bea", "Carl", "Irene"][i]}`) }).click();
    await page.getByLabel("Tap", { exact: true }).check();
    await page.getByLabel("Sound").selectOption({ label: sound });
    await page.getByRole("button", { name: "Start 30 seconds" }).click();
    const tap = page.getByRole("button", { name: "Tap at each stand" });
    await tap.waitFor(); await expect(tap).toBeFocused();
    if (i === 0) await checkPage(page);
    if (i === 2) {
      // Someone stops halfway: nothing is kept.
      await tap.click(); await page.getByRole("button", { name: "Stop and start over" }).click();
      await expect(page.getByRole("button", { name: "Start 30 seconds" })).toBeVisible(); break;
    }
    for (let n = 0; n < 11 + i; n++) { if (n % 2) await page.keyboard.press("Space"); else await tap.click(); }
    await expect(page.getByLabel("Full stands in 30 seconds")).toHaveValue(String(11 + i), { timeout: 40_000 });
    if (i === 1) await page.getByLabel(/They pushed up with their arms/).check();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.locator(".stage .told")).toContainText(i ? "0 stands" : "11 stands");
  }
  expect(errors).toEqual([]);
});

test("the camera: nothing leaves the device, and the person has the last word", async ({ page, context, baseURL }) => {
  test.setTimeout(150_000);
  const errors = watch(page), sent: string[] = [], large: string[] = [];
  await context.grantPermissions(["camera"]);
  context.on("request", (r) => {
    const url = new URL(r.url());
    if (!/^(blob|data):$/.test(url.protocol) && url.origin !== new URL(baseURL!).origin) sent.push(r.url());
    if (r.method() !== "GET" && (r.postDataBuffer()?.length ?? 0) > 400) large.push(`${r.url()} ${r.postDataBuffer()!.length}`);
  });
  await sample(page); await openClass(page);
  await page.getByRole("button", { name: /^Walt/ }).click();
  await expect(page.getByLabel("Camera", { exact: true })).toBeChecked();
  const start = page.getByRole("button", { name: "Start 30 seconds" });
  await expect(start).toBeEnabled({ timeout: 60_000 });
  await expect(page.locator(".tip").first()).not.toHaveText(/Good\./);
  await start.click();
  const score = page.getByLabel("Full stands in 30 seconds");
  await expect(score).toHaveValue("0", { timeout: 45_000 });
  await expect(page.getByText("The camera counted 0.")).toBeVisible();
  await score.fill("12");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".stage .told")).toContainText("12 stands");
  await page.getByRole("link", { name: "Open Walt H.'s page" }).click();
  await expect(page.getByText("Camera said 0, changed by")).toBeVisible();
  expect(sent).toEqual([]); expect(large).toEqual([]); expect(errors).toEqual([]);
});

test("the camera reads no pictures after the count, and reads again for another one", async ({ page, context }) => {
  test.setTimeout(150_000);
  await context.grantPermissions(["camera"]);
  // Each picture that is read is drawn, so the drawing is wiped once for each. The page's clock can jump over the 30 seconds.
  await page.addInitScript(() => {
    const w = window as unknown as { pictures: number; skip: number }, wipe = CanvasRenderingContext2D.prototype.clearRect, clock = performance.now.bind(performance);
    w.pictures = 0; w.skip = 0; performance.now = () => clock() + w.skip;
    CanvasRenderingContext2D.prototype.clearRect = function (...a) { if (this.canvas.closest(".view")) w.pictures++; return wipe.apply(this, a); };
  });
  const pictures = () => page.evaluate(() => (window as unknown as { pictures: number }).pictures);
  const reads = async () => { const was = await pictures(); await expect.poll(pictures, { timeout: 30_000 }).toBeGreaterThan(was + 2); };
  const rests = async () => { const was = await pictures(); await page.waitForTimeout(3000); expect(await pictures()).toBe(was); };
  const count = async () => {
    await page.getByRole("button", { name: "Start 30 seconds" }).click({ timeout: 60_000 });
    await expect(page.locator('.run[data-phase="go"]')).toBeVisible({ timeout: 30_000 }); await reads();
    await page.evaluate(() => { (window as unknown as { skip: number }).skip += 31_000; });
    await expect(page.getByText("The camera counted 0.")).toBeVisible({ timeout: 30_000 });
  };
  await sample(page); await openClass(page); await page.getByRole("button", { name: /^Walt/ }).click();
  await count(); await rests();
  await page.getByRole("button", { name: "Do it again" }).click(); await reads();
  await count(); await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".stage .told")).toContainText("0 stands", { timeout: 30_000 }); await rests();
  await page.getByRole("button", { name: "Another test for Walt H." }).click(); await reads();
});

test("a video from the device is read in the browser", async ({ page, context }) => {
  // STAND_VIDEO is a film of one person, STAND_COUNT how often they stood up. Without them a film with nobody in it is used.
  test.setTimeout(400_000);
  const film = process.env.STAND_VIDEO, sent: string[] = [];
  if (film) expect(existsSync(film)).toBe(true);
  context.on("request", (r) => { if (r.method() !== "GET" && (r.postDataBuffer()?.length ?? 0) > 400) sent.push(r.url()); });
  await sample(page); await openClass(page);
  await page.getByRole("button", { name: /^Hiro/ }).click();
  await page.getByLabel("A video").check();
  await page.locator('input[type="file"]').setInputFiles(film ?? "tests/fixtures/nobody.webm");
  const start = page.getByRole("button", { name: "Start 30 seconds" });
  await expect(start).toBeEnabled({ timeout: 60_000 });
  await start.click();
  await expect(page.getByLabel("Full stands in 30 seconds")).toHaveValue(film ? process.env.STAND_COUNT! : "0", { timeout: 280_000 });
  expect(sent).toEqual([]);
});

test("a blocked camera says what to do", async ({ page }) => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("no", "NotAllowedError")); });
  await sample(page); await openClass(page);
  await page.getByRole("button", { name: /^Walt/ }).click();
  await expect(page.getByRole("alert").filter({ hasText: "This browser blocked the camera." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start 30 seconds" })).toBeDisabled();
});

test("a 0 because of the arms says so everywhere it is shown", async ({ page }) => {
  await sample(page); await openClass(page);
  const why = "0 stands, because they used their arms.";
  await page.getByRole("button", { name: /^Bea T\./ }).click();
  await page.getByLabel("Type it in").check(); await page.getByLabel("Full stands in 30 seconds").fill("9");
  await page.getByLabel(/They pushed up with their arms/).check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator(".stage .told")).toContainText(why);
  await page.reload(); await expect(page.locator("tr", { hasText: "Bea T." })).toContainText("0, used arms");
  await page.goto("/app"); await expect(page.locator(".talk-with")).toContainText(why);
  await page.getByRole("link", { name: "Bea T." }).click(); await page.waitForURL("**/people/*");
  await expect(page.locator(".told").first()).toContainText(why); await checkPage(page);
  await page.getByRole("link", { name: "A page for Bea T." }).click(); await page.waitForURL("**/paper");
  await expect(page.locator("article")).toContainText("Using your arms makes the count 0 in this test");
  await expect(page.locator("article")).not.toContainText("bigger change");
  await page.goto("/app/report"); await expect(page.locator("article")).toContainText("1 of the last tests counts as 0 because the person used their arms.");
});

test("one leg by stopwatch", async ({ page }) => {
  await sample(page); await openClass(page);
  await page.getByRole("link", { name: "Dolores M." }).click();
  await page.getByRole("button", { name: "Foot up, start" }).click();
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Foot down" }).click();
  await page.locator(".balance").getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Timed today.")).toBeVisible();
});

test("the report for a funder has no names, on screen, paper and in the spreadsheet", async ({ page }) => {
  await sample(page);
  await openMenu(page); await page.getByRole("link", { name: "Before and after" }).click(); await page.waitForURL("**/report");
  const paper = page.locator("article");
  await expect(paper).toContainText("16 people were tested at least twice.");
  await page.locator("select[name=class]").selectOption({ label: "Friday gentle movement" });
  await page.getByRole("button", { name: "Show" }).click();
  await expect(paper).toContainText("5 people were tested at least twice.");
  for (const n of ["Walt", "Pearl", "Otis"]) await expect(paper).not.toContainText(n);
  const file = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download as a spreadsheet" }).click();
  expect((await file).suggestedFilename()).toMatch(/\.csv$/);
  await page.goto(`/app/report?from=${ago(3)}&to=${ago(1)}`);
  await expect(page.getByRole("heading", { name: "Not enough tests yet" })).toBeVisible();
});

test("an instructor sees their own classes, the owner only what people agreed to; reset, export, delete", async ({ page, browser }) => {
  const errors = watch(page), email = await signUp(page), guest = newEmail("guest");
  await openMenu(page); await page.getByRole("link", { name: "Center", exact: true }).click();
  await page.getByLabel("Email of the person to invite").fill(guest);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(page.getByText(guest)).toBeVisible();
  const other = await browser.newContext(), theirs = await other.newPage();
  await theirs.goto(linkIn(lastMail(guest)));
  await expect(theirs.getByRole("heading", { name: "Join Corner Center" })).toBeVisible();
  await theirs.getByLabel("Your name").fill("Guest");
  await theirs.getByLabel("Password").fill(password);
  await theirs.getByRole("button", { name: "Create account and join" }).click();
  await theirs.waitForURL("**/app");

  await theirs.goto("/app/classes/new");
  await theirs.getByLabel("Name of the class").fill("Guest's class");
  await theirs.getByRole("button", { name: "Add class" }).click();
  await theirs.getByLabel("Names, one on each line").fill("Ines C.");
  await theirs.getByRole("button", { name: "Add these people" }).click();
  await typeIn(theirs, "Ines C", ago(0), 11);

  // Ines has not agreed that the owner sees her count. Then she does.
  await openClass(page, "Guest's class");
  await expect(page.locator(".closed")).toContainText("with their instructor");
  await theirs.getByRole("link", { name: /Open Ines/ }).click();
  await theirs.getByLabel(/The center's owner may see/).check();
  await expect(theirs.getByText("Saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /^Ines C\./ })).toBeVisible();
  await theirs.goto("/app/history");
  await expect(theirs.getByText("only an owner can read it")).toBeVisible();
  // The zone came from the browser when the workspace was made. Only an owner can change it.
  const here = page.url(), zone = page.getByRole("combobox", { name: "Time zone" });
  await page.goto("/app/settings"); await expect(zone).toHaveValue(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone));
  await zone.selectOption("America/Los_Angeles"); await page.getByRole("button", { name: "Save time zone" }).click(); await expect(page.getByText("Saved.")).toBeVisible();
  await page.reload(); await expect(zone).toHaveValue("America/Los_Angeles"); await page.goto(here);
  await theirs.goto("/app/settings"); await expect(theirs.getByText("Pacific. An owner can change it.")).toBeVisible(); await expect(theirs.getByRole("combobox", { name: "Time zone" })).toHaveCount(0);
  await other.close();

  await page.getByRole("link", { name: "Ines C." }).click();
  await page.getByRole("button", { name: "Has left the class" }).click();
  await page.getByRole("button", { name: "Bring back" }).click();
  await expect(page.getByRole("button", { name: "Has left the class" })).toBeVisible();
  await page.getByRole("button", { name: "Delete person" }).click();
  await page.getByRole("button", { name: /^Yes/ }).click();
  await page.waitForURL("**/classes/*");
  await expect(page.getByText("Ines")).toHaveCount(0);

  await openMenu(page); await page.getByRole("button", { name: "Sign out" }).click(); await page.waitForURL("**/");
  await page.goto("/forgot");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send me a link" }).click();
  await expect(page.getByText("a link is on its way")).toBeVisible();
  await page.goto(linkIn(lastMail(email)));
  await page.getByLabel("New password").fill("a brand new password");
  await page.getByRole("button", { name: "Save new password" }).click();
  await page.waitForURL("**/sign-in?reset=1");
  await signIn(page, email, "a brand new password");

  await page.goto("/app/settings");
  const zip = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download everything" }).click();
  expect((await zip).suggestedFilename()).toMatch(/\.zip$/);
  await page.getByRole("button", { name: "Delete center" }).click();
  await page.getByRole("button", { name: /^Yes/ }).click();
  await page.waitForURL("**/welcome");
  expect(errors).toEqual([]);
});

test("the person on the home page stands up by button, by drag, and only a full stand counts", async ({ page }) => {
  await page.goto("/");
  const board = page.locator(".board b"), status = page.locator(".scene [role=status]");
  await page.getByRole("button", { name: "Stand up" }).click();
  await expect(board).toHaveText("1");
  await page.getByRole("button", { name: "Sit down" }).click(); await page.waitForTimeout(1200);
  const who = page.locator(".sitter"); await who.scrollIntoViewIfNeeded();
  const b = (await who.boundingBox())!, pull = async (part: number) => {
    await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.6); await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height * (0.6 - part), { steps: 12 }); await page.waitForTimeout(400); await page.mouse.up(); await page.waitForTimeout(1300);
  };
  await pull(0.16);
  await expect(status).toHaveText("Not counted: not all the way up."); await expect(board).toHaveText("1");
  await pull(0.45);
  await expect(board).toHaveText("2");
  const slider = page.getByRole("slider"), told = page.locator(".slip .told");
  await expect(told).toContainText("Fewer than usual");
  await slider.focus(); for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  await expect(told).toContainText("About as usual");
});

test("the sample fills every screen without an account", async ({ page }) => {
  test.setTimeout(150_000);
  const errors = watch(page);
  await sample(page);
  await expect(page.getByText("Everyone here is made up.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "To talk with 1" })).toBeVisible();
  await checkPage(page);
  for (const c of ["Tuesday strength", "Friday gentle movement"]) { await openClass(page, c); await checkPage(page); }
  await openClass(page);
  for (const w of ["Tap", "Type it in", "A video"]) { await page.getByRole("button", { name: /^Walt/ }).click(); await page.getByLabel(w, { exact: true }).check(); await checkPage(page); }
  for (const [name, head] of [["Walt H.", "Fewer than usual"], ["Dolores M.", "More than usual"], ["Irene K.", "About as usual"], ["Ruth A.", "A little fewer"], ["George W.", "First test"]]) {
    await openClass(page); await page.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { name: head })).toBeVisible(); await checkPage(page);
    await page.getByRole("link", { name: /^A page for/ }).click(); await page.waitForURL("**/paper"); await checkPage(page);
  }
  for (const p of ["/app/report", "/app/history", "/app/settings", "/app/classes/new"]) { await page.goto(p); await checkPage(page); }
  expect(errors).toEqual([]);
});

test("on a phone the links are behind one Menu button", async ({ page }, info) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu", exact: true }), link = page.locator("header").getByRole("link", { name: "Pricing" });
  await expect(page.getByRole("button", { name: "Try it with a sample class" })).toBeInViewport();
  if (info.project.name !== "phone") { await expect(button).toBeHidden(); await expect(link).toBeVisible(); return; }
  await expect(link).toBeHidden();
  expect((await page.locator("header").boundingBox())!.height).toBeLessThan(80);
  await button.click(); await checkPage(page);
  await page.keyboard.press("Escape"); await expect(link).toBeHidden(); await expect(button).toBeFocused();
  await button.click(); await link.click();
  await page.waitForURL("**/pricing");
});

test("a message from the contact page is kept", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Sam");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByLabel("Message").fill("Hello there");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status").filter({ hasText: /message/ })).toBeVisible();
});

test("wrong password says so", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("not the password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Invalid email or password" })).toBeVisible();
});

test("every page is accessible and fits the screen", async ({ page }) => {
  for (const path of ["/", "/how-it-works", "/pricing", "/method", "/help", "/contact", "/privacy", "/terms", "/sign-up", "/sign-in", "/forgot", "/reset", "/no-such-page"]) {
    await page.goto(path);
    if (path === "/help") for (const s of await page.locator("summary").all()) await s.click();
    await checkPage(page);
  }
  await signUp(page);
  for (const path of ["/app", "/app/history", "/app/settings", "/app/account", "/app/report"]) { await page.goto(path); await checkPage(page); }
});
