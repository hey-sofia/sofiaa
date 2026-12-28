/**
 * Compares how the site and CV look in the working tree with another version.
 *
 *   npm run check:visual                    compare with origin/main
 *   npm run check:visual -- --base <ref>    compare with another commit
 *   npm run check:visual -- --pdf           only the CV, which is quicker
 *
 * Differences aren't failures, as they're often the point of a change. It
 * prints the images to look at, and only exits with an error if it can't run.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";

const { values: options } = parseArgs({
  options: {
    base: { type: "string", default: "origin/main" },
    pdf: { type: "boolean", default: false },
  },
});

const root = resolve(import.meta.dirname, "..");
const cache = join(root, "node_modules/.cache/check-visual");
const report = join(cache, "report");
const run = (command, args, cwd = root) =>
  execFileSync(command, args, {
    cwd,
    stdio: ["ignore", "pipe", "inherit"],
    maxBuffer: 1024 ** 3,
  });

/** Builds a commit in the cache, or reuses it if that's already been done */
async function buildBase(ref) {
  const commit = run("git", ["rev-parse", `${ref}^{commit}`])
    .toString()
    .trim();
  const folder = join(cache, commit);
  const dist = join(folder, "dist");
  if (!existsSync(join(folder, "built"))) {
    await rm(folder, { recursive: true, force: true });
    await mkdir(folder, { recursive: true });
    const archive = join(folder, "source.tar");
    run("git", ["archive", "-o", archive, commit]);
    run("tar", ["-xf", archive, "-C", folder]);
    run("npm", ["ci", "--no-audit", "--no-fund"], folder);
    run("npm", ["run", "build"], folder);
    await writeFile(join(folder, "built"), "");
  }
  return { commit, dist };
}

const contentTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

function serve(folder) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    let file = join(folder, decodeURIComponent(pathname));
    if (!extname(file)) file = join(file, "index.html");
    try {
      if (!file.startsWith(folder + sep)) throw new Error("Outside folder");
      const body = await readFile(file);
      response.setHeader(
        "Content-Type",
        contentTypes[extname(file)] ?? "application/octet-stream",
      );
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  return new Promise((done) => {
    server.listen(0, "127.0.0.1", () => {
      done({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function findPages(dist) {
  const files = await readdir(dist, { recursive: true });
  return files
    .filter((file) => file.endsWith(".html"))
    .map((file) => `/${file.split(sep).join("/")}`.replace(/index\.html$/, ""));
}

async function screenshot(browser, url, { width, colorScheme }) {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    colorScheme,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  // The noise texture is random in every build, so it would always differ
  await page.addStyleTag({
    content: ".noise, .acc-details { background-image: none !important; }",
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) => {
        image.loading = "eager";
        return image.decode().catch(() => {});
      }),
    );
  });
  // Otherwise a page that lost its styles could be mistaken for a real change
  const loaded = await page.evaluate(
    () =>
      document.styleSheets.length > 0 &&
      document.fonts.check("16px Excalifont"),
  );
  if (!loaded) throw new Error(`Styles or fonts didn't load on ${url}`);
  const text = await page.innerText("body");
  const image = await page.screenshot({
    fullPage: true,
    animations: "disabled",
  });
  await context.close();
  return { image, text };
}

/** Draws every page of the CV with pdf.js, returning one PNG for each */
async function renderCv(page, pdf) {
  const images = await page.evaluate(async (base64) => {
    const pdfjs = await import("/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "/build/pdf.worker.mjs";
    const document_ = await pdfjs.getDocument({
      data: Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)),
      standardFontDataUrl: "/standard_fonts/",
    }).promise;
    const urls = [];
    for (let i = 1; i <= document_.numPages; i++) {
      const pdfPage = await document_.getPage(i);
      const viewport = pdfPage.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await pdfPage.render({ canvas, viewport }).promise;
      urls.push(canvas.toDataURL("image/png"));
    }
    return urls;
  }, pdf.toString("base64"));
  return images.map((url) => Buffer.from(url.split(",")[1], "base64"));
}

/** Compares two PNGs, returning before | after | changed pixels in red */
function compareImages(page, before, after) {
  return page.evaluate(
    async (images) => {
      const [a, b] = await Promise.all(
        images.map(async (base64) => {
          const image = new Image();
          image.src = `data:image/png;base64,${base64}`;
          await image.decode();
          return image;
        }),
      );
      const width = Math.max(a.width, b.width);
      const height = Math.max(a.height, b.height);
      const canvas = document.createElement("canvas");
      canvas.width = width * 3;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(a, 0, 0);
      context.drawImage(b, width, 0);
      const x = context.getImageData(0, 0, width, height).data;
      const y = context.getImageData(width, 0, width, height).data;
      const changes = context.createImageData(width, height);
      let changed = 0;
      for (let i = 0; i < x.length; i += 4) {
        const same =
          x[i] === y[i] &&
          x[i + 1] === y[i + 1] &&
          x[i + 2] === y[i + 2] &&
          x[i + 3] === y[i + 3];
        if (!same) changed++;
        changes.data.set(same ? [255, 255, 255, 255] : [220, 0, 0, 255], i);
      }
      context.putImageData(changes, width * 2, 0);
      return {
        percent: (changed / (width * height)) * 100,
        url: changed ? canvas.toDataURL("image/png") : undefined,
      };
    },
    [before.toString("base64"), after.toString("base64")],
  );
}

/** Lines of text that were removed or added */
function compareText(before, after) {
  const [a, b] = [before, after].map((text) => text.split("\n"));
  return [
    ...a.filter((line) => !b.includes(line)).map((line) => `    - ${line}`),
    ...b.filter((line) => !a.includes(line)).map((line) => `    + ${line}`),
  ];
}

console.log(`Building ${options.base} and the working tree...`);
const base = await buildBase(options.base);
run("npm", ["run", "build"]);
await rm(report, { recursive: true, force: true });
await mkdir(report, { recursive: true });

const dists = { before: base.dist, after: join(root, "dist") };
const servers = await Promise.all([
  serve(dists.before),
  serve(dists.after),
  serve(join(root, "node_modules/pdfjs-dist")),
]);
const [before, after, pdfjs] = servers;
const browser = await chromium.launch();
let changes = 0;

try {
  const tools = await browser.newPage();
  // Any page on this server will do, as it's only needed to import pdf.js
  await tools.goto(`${pdfjs.url}/package.json`);

  /** Compares two images, saving and reporting any difference */
  const check = async (name, first, second, text = []) => {
    await writeFile(join(report, `${name}.png`), second);
    const { percent, url } = await compareImages(tools, first, second);
    if (!url) return console.log(`  same     ${name}`);
    changes++;
    const file = join(report, `${name}-changes.png`);
    await writeFile(file, Buffer.from(url.split(",")[1], "base64"));
    console.log(`  CHANGED  ${name} (${percent.toFixed(2)}%) ${file}`);
    if (text.length) console.log(text.join("\n"));
  };

  console.log(`\nCompared with ${options.base} (${base.commit.slice(0, 7)}):`);
  const [oldCv, newCv] = await Promise.all(
    Object.values(dists).map(async (dist) => {
      const file = join(dist, "sofia-cv.pdf");
      return existsSync(file) ? renderCv(tools, await readFile(file)) : [];
    }),
  );
  for (let i = 0; i < Math.max(oldCv.length, newCv.length); i++) {
    const name = `cv-pdf-page-${i + 1}`;
    if (oldCv[i] && newCv[i]) {
      await check(name, oldCv[i], newCv[i]);
    } else {
      changes++;
      if (newCv[i]) await writeFile(join(report, `${name}.png`), newCv[i]);
      console.log(`  ${newCv[i] ? "NEW      " : "REMOVED  "}${name}`);
    }
  }

  if (!options.pdf) {
    const [oldPages, newPages] = await Promise.all(
      Object.values(dists).map(findPages),
    );
    const jobs = [...new Set([...oldPages, ...newPages])]
      .sort()
      .flatMap((path) =>
        [1280, 375].flatMap((width) =>
          ["light", "dark"].map((colorScheme) => ({
            path,
            width,
            colorScheme,
          })),
        ),
      );
    // A few at a time, to go easy on the computer
    const work = async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        const page = job.path.replace(/^\/|\/$|\.html$/g, "") || "home";
        const name = `${page.replaceAll("/", "-")}-${job.width}-${job.colorScheme}`;
        const inOld = oldPages.includes(job.path);
        const inNew = newPages.includes(job.path);
        const first =
          inOld && (await screenshot(browser, before.url + job.path, job));
        const second =
          inNew && (await screenshot(browser, after.url + job.path, job));
        if (first && second) {
          await check(
            name,
            first.image,
            second.image,
            compareText(first.text, second.text),
          );
        } else {
          changes++;
          if (second)
            await writeFile(join(report, `${name}.png`), second.image);
          console.log(`  ${second ? "NEW      " : "REMOVED  "}${name}`);
        }
      }
    };
    await Promise.all([work(), work(), work()]);
  }
} finally {
  await browser.close();
  for (const { server } of servers) server.close();
}

console.log(
  changes
    ? `\n${changes} changed. Each -changes.png shows before, after, and the changed pixels in red.`
    : "\nNothing looks different.",
);
console.log(`Images of the new version: ${report}`);
