// Send X to @hammsyyh_ — entry program (Node 22, standard library only).
// Reads POST.json from the repository root and copies it byte-for-byte to
// the output directory the harness provides via MAKEFUN_OUTPUT_DIR.
// Fails loudly (non-zero exit + clear message) when the file is missing,
// empty, malformed, or does not name a valid X post address, so a broken
// entry never passes silently.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const postPath = join(repoRoot, "POST.json");

// An X post address: x.com or twitter.com, optional www./mobile. prefix,
// /status/<digits>, optional query or fragment after it.
const POST_URL = /^(https?:\/\/)?(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+([/?#].*)?$/;

function fail(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outputDir) {
  fail("MAKEFUN_OUTPUT_DIR is not set; cannot write output.");
}

if (!existsSync(postPath)) {
  fail(`POST.json not found at ${postPath}.`);
}

const raw = readFileSync(postPath, "utf8");
if (!raw.trim()) {
  fail("POST.json is empty; the entry names no post.");
}

let data: unknown;
try {
  data = JSON.parse(raw);
} catch (err) {
  fail(`POST.json is not valid JSON: ${(err as Error).message}`);
}

if (!data || typeof data !== "object" || Array.isArray(data)) {
  fail('POST.json must be a JSON object like {"url": "https://x.com/<handle>/status/<id>"}.');
}

const url = (data as { url?: unknown }).url;
if (typeof url !== "string" || !url.trim()) {
  fail('POST.json "url" is missing or empty; fill in the posted X status URL before submitting.');
}
if (!POST_URL.test(url.trim())) {
  fail(`POST.json "url" is not a valid X post URL: ${String(url)}`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POST.json"), raw);
console.log(`Copied POST.json to ${outputDir}/POST.json`);
