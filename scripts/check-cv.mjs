/**
 * Checks the built CV is intact: run `npm run build` first.
 * This reads the PDF's text, so it can't tell whether the page looks right.
 */
import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { cvPath, profile } from "../src/data/profile.ts";

const MAX_PAGES = 2;

const data = new Uint8Array(
  await readFile(new URL(`../dist${cvPath}`, import.meta.url)),
);
const pdf = await getDocument({ data, verbosity: 0 }).promise;

let text = "";
const links = new Set();
for (let i = 1; i <= pdf.numPages; i++) {
  const page = await pdf.getPage(i);
  const { items } = await page.getTextContent();
  text += items.map(({ str }) => str).join(" ") + " ";
  for (const { unsafeUrl } of await page.getAnnotations()) links.add(unsafeUrl);
}
text = text.replace(/\s+/g, " ");

const problems = [];
if (pdf.numPages > MAX_PAGES) {
  problems.push(`${pdf.numPages} pages long, the limit is ${MAX_PAGES}`);
}
for (const expected of [
  profile.name,
  profile.email,
  "Key skills",
  "Experience",
  "Education",
  "Projects",
]) {
  if (!text.includes(expected)) problems.push(`missing text "${expected}"`);
}
for (const expected of [
  `mailto:${profile.email}`,
  profile.website,
  profile.github,
  profile.linkedin,
]) {
  if (!links.has(expected)) problems.push(`missing link ${expected}`);
}

if (problems.length) {
  console.error(`CV check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`CV check passed (${pdf.numPages} pages)`);
