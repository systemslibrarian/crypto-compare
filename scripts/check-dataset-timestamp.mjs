#!/usr/bin/env node
// Check the build timestamp in the exported dataset, and hand it to the workflow.
// gate.yml runs this so a bump that breaks the export cannot merge, and pages.yml
// runs the same file, where scripts/check-deployed-dataset.mjs later compares the
// timestamp with the one that the public site serves.
import { appendFileSync, readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(new URL("../out/data/index.json", import.meta.url), "utf8"));
const { generatedAt } = manifest;
if (typeof generatedAt !== "string" || !Number.isFinite(Date.parse(generatedAt))
  || new Date(generatedAt).toISOString() !== generatedAt) {
  throw new Error("Exported dataset timestamp is missing or is not canonical ISO UTC");
}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `generated_at=${generatedAt}\n`);
console.log(`Exported dataset timestamp: ${generatedAt}`);
