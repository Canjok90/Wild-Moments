import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const contentSource = read("../content.js");
const localeSource = read("../locales.js");
const indexHtml = read("../index.html");
const storyHtml = read("../story.html");

const context = { window: {} };
vm.runInNewContext(contentSource, context);
const entries = context.window.WILD_MOMENTS;

const fail = (message) => {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
};
const requiredFields = ["id", "title", "date", "location", "category", "label", "collections", "image", "alt", "excerpt", "body"];
const languages = ["et", "en", "zh", "es"];
const validCategories = new Set(["nature", "travel", "life"]);
const validCollections = new Set(["journal", "adventures", "places", "moments"]);

if (!Array.isArray(entries) || entries.length === 0) {
  fail("content.js must define a non-empty WILD_MOMENTS array");
} else {
  const ids = new Set();
  for (const entry of entries) {
    for (const field of requiredFields) {
      if (entry[field] === undefined || entry[field] === null || entry[field] === "") {
        fail(`Entry ${entry.id || "(without id)"} is missing required field: ${field}`);
      }
    }
    if (ids.has(entry.id)) fail(`Duplicate entry id: ${entry.id}`);
    ids.add(entry.id);
    if (!validCategories.has(entry.category)) fail(`Invalid category on ${entry.id}: ${entry.category}`);
    if (!Array.isArray(entry.collections) || entry.collections.some((name) => !validCollections.has(name))) {
      fail(`Invalid collections on ${entry.id}`);
    }
    for (const language of languages) {
      const translation = entry.translations?.[language];
      if (!translation) {
        fail(`Entry ${entry.id} has no ${language} translation`);
        continue;
      }
      for (const field of ["title", "date", "location", "label", "excerpt", "body", "alt"]) {
        if (!translation[field]) fail(`Entry ${entry.id} is missing ${language} translation field: ${field}`);
      }
    }
  }
  console.log(`Content check passed: ${entries.length} entries, unique IDs, required fields and ${languages.length} translations per entry.`);
}

const htmlKeys = new Set(
  [...(indexHtml + storyHtml).matchAll(/data-i18n(?:-aria|-meta|-title)?="([^"]+)"/g)].map((match) => match[1])
);
htmlKeys.add("openPhoto");
for (const key of htmlKeys) {
  const count = (localeSource.match(new RegExp(`\\b${key}\\s*:`, "g")) || []).length;
  if (count < 5) fail(`Interface key "${key}" must have translations in all five languages (found ${count})`);
}
for (const language of ["ru", ...languages]) {
  if (!new RegExp(`\\b${language}:\\s*\\{`).test(localeSource)) fail(`Missing locale dictionary: ${language}`);
}
if (process.exitCode) process.exit(1);
console.log(`Locale check passed: ${htmlKeys.size} interface keys are translated into all five languages.`);
