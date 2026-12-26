#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile, appendFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const rootDomain = (await readFile(new URL("../CNAME", import.meta.url), "utf8")).trim();
const publicDomain = (await readFile(new URL("../public/CNAME", import.meta.url), "utf8")).trim();
assert.equal(publicDomain, rootDomain, "Root and public CNAME files must agree");
assert.match(rootDomain, /^[a-z0-9.-]+$/i, "CNAME must contain a hostname");
const origin = new URL(`https://${rootDomain}/`);
const expectedGeneratedAt = process.env.EXPECTED_DATASET_GENERATED_AT;
assert.equal(typeof expectedGeneratedAt, "string", "The workflow must supply its artifact's dataset timestamp");
assert.ok(Number.isFinite(Date.parse(expectedGeneratedAt)), "Expected dataset timestamp must be valid");
assert.equal(new Date(expectedGeneratedAt).toISOString(), expectedGeneratedAt, "Expected timestamp must be canonical ISO UTC");
const versionPattern = pkg.version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pageVersion = new RegExp(`dataset\\s+v\\s*${versionPattern}(?![\\d.])`, "i");

async function resource(path, attempt, json = true) {
  const url = new URL(path, origin);
  url.searchParams.set("release", pkg.version);
  url.searchParams.set("deployment", process.env.GITHUB_SHA ?? "manual");
  url.searchParams.set("attempt", String(attempt));
  const response = await fetch(url, {
    headers: { "Cache-Control": "no-cache", Accept: json ? "application/json" : "text/html" },
    signal: AbortSignal.timeout(12000),
  });
  assert.equal(response.status, 200, `${path || "/"} returned HTTP ${response.status}`);
  return json ? response.json() : response.text();
}

async function verify(attempt) {
  const [index, algorithms, implementations, home, about] = await Promise.all([
    resource("data/index.json", attempt),
    resource("data/algorithms.json", attempt),
    resource("data/implementations.json", attempt),
    resource("", attempt, false),
    resource("about/", attempt, false),
  ]);
  for (const envelope of [index, algorithms, implementations]) {
    assert.equal(envelope.version, pkg.version, "Public dataset version differs from this release");
    assert.equal(envelope.generatedAt, expectedGeneratedAt, "Public JSON does not match this deployment artifact");
  }
  assert.ok(Array.isArray(algorithms.data), "Algorithms payload must be an array");
  assert.ok(Array.isArray(implementations.data), "Implementations payload must be an array");
  assert.equal(algorithms.data.length, index.data.counts.algorithms);
  assert.equal(implementations.data.length, index.data.counts.implementations);
  assert.equal(new Set(algorithms.data.map((entry) => entry.id)).size, algorithms.data.length);
  for (const [label, html] of [["home", home], ["about", about]]) {
    const visibleText = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ");
    assert.match(visibleText, pageVersion, `${label} page does not show dataset v${pkg.version}`);
  }
  const reviewed = algorithms.data.filter((entry) => entry.sourceReview);
  for (const entry of reviewed) {
    assert.match(entry.sourceReview.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(entry.sourceReview.scope.trim().length > 0);
    assert.ok(entry.sourceReview.sourceUrls.length > 0);
    const cited = new Set((entry.sources ?? []).map((source) => source.url));
    for (const url of entry.sourceReview.sourceUrls) assert.ok(cited.has(url), `${entry.id}: uncited checked URL`);
  }
  return {
    origin: origin.href,
    version: pkg.version,
    generatedAt: index.generatedAt,
    algorithms: algorithms.data.length,
    implementationMappings: implementations.data.length,
    scopedSourceChecks: reviewed.length,
    latestSourceCheck: reviewed.map((entry) => entry.sourceReview.checkedAt).sort().at(-1) ?? null,
    profileChecks: algorithms.data.filter((entry) => ["frodokem", "hqc", "classic_mceliece"].includes(entry.id))
      .map(({ id, name, publicKeySize, ciphertextSize, sharedSecretSize }) => ({
        id, name, publicKeySize, ciphertextSize, sharedSecretSize,
      })),
  };
}

for (let attempt = 1; attempt <= 12; attempt += 1) {
  try {
    const result = await verify(attempt);
    console.log("Public deployment verified:");
    console.log(JSON.stringify(result, null, 2));
    if (process.env.GITHUB_STEP_SUMMARY) {
      await appendFile(process.env.GITHUB_STEP_SUMMARY,
        `## Public deployment verified\n\n- Site: ${result.origin}\n- Dataset: v${result.version}\n- Algorithms: ${result.algorithms}\n- Implementation mappings: ${result.implementationMappings}\n- Scoped source checks: ${result.scopedSourceChecks}\n- Latest source check: ${result.latestSourceCheck}\n- JSON build timestamp: ${result.generatedAt}\n\nHome and About HTML and all checked JSON envelopes match the release.\n`);
    }
    break;
  } catch (error) {
    console.warn(`Public verification attempt ${attempt}/12: ${error.message}`);
    if (attempt === 12) throw error;
    await delay(10000);
  }
}
