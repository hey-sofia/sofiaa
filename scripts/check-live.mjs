/**
 * Checks a running copy of the site works for a visitor.
 *
 *   npm run check:live                            the live site and sofia.cv
 *   npm run check:live -- http://localhost:4321   another copy, such as a preview
 */
import { chromium } from "playwright";

const liveSite = "https://www.sofia.bio";
const site = (process.argv[2] ?? liveSite).replace(/\/$/, "");
const problems = [];
const check = (name, passed) => {
  console.log(`  ${passed ? "ok    " : "FAILED"} ${name}`);
  if (!passed) problems.push(name);
};

console.log(`Checking ${site}`);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 750 } });
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on("pageerror", ({ message }) => errors.push(message));

  await page.goto(site, { waitUntil: "networkidle" });
  await page.evaluate(() => (window.sameDocument = true));
  for (const path of ["experience", "education", "projects", "cv"]) {
    await page.locator("header a.btn.smol").click();
    await page.locator(`header a[href="/${path}"]`).click();
    await page.waitForURL(new RegExp(`/${path}/?$`));
    await page.waitForLoadState("networkidle");
    check(
      `/${path} opens from the menu`,
      await page.locator("main h1").isVisible(),
    );
  }
  check(
    "page transitions don't reload the page",
    await page.evaluate(() => window.sameDocument === true),
  );

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText("Download PDF").click(),
  ]);
  check("CV downloads", download.suggestedFilename() === "sofia-cv.pdf");

  await page.goto(`${site}/experience`, { waitUntil: "networkidle" });
  const accordion = page.locator("main details").first();
  await accordion.locator("summary").click();
  check("accordions open", await accordion.evaluate(({ open }) => open));
  check(`no script errors ${errors.join("; ")}`.trim(), !errors.length);
} catch (error) {
  check(error.message.split("\n")[0], false);
} finally {
  await browser.close();
}

if (site === liveSite) {
  for (const [from, to] of [
    ["https://sofia.cv", "/cv"],
    ["https://www.sofia.cv", "/cv"],
    ["https://sofia.cv/pdf", "/sofia-cv.pdf"],
  ]) {
    const response = await fetch(from).catch(() => undefined);
    check(
      `${from} opens ${to}`,
      response?.ok && response.url === liveSite + to,
    );
  }
}

if (problems.length) {
  console.error(`\n${problems.length} failed`);
  process.exit(1);
}
console.log("\nEverything works");
