import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "@/data/algorithms";
import { ALGORITHM_PROVENANCE } from "@/data/provenance";
import { withProvenance } from "@/lib/dataset";
import { summarizeReviewWindow } from "@/lib/trust";
import { validateAlgorithms } from "@/lib/validation";
import { buildRows, exportToCSV, exportToMarkdown } from "@/lib/comparison";
import FooterShell from "@/components/FooterShell";

const dataset = withProvenance(ALGORITHMS);

describe("scoped source checks", () => {
  it("keeps a targeted source check separate from the broader review", () => {
    const refreshed = dataset.find((entry) => entry.id === "mldsa44");
    if (!refreshed) throw new Error("Missing ML-DSA-44 fixture");
    expect(refreshed.sourceReview?.checkedAt).toBe("2026-12-26");
    expect(refreshed?.lastReviewed).toBe("2026-09-17");
    expect(dataset.find((entry) => entry.id === "blake3")?.sourceReview).toBeUndefined();
    expect(JSON.parse(JSON.stringify(refreshed)).sourceReview.sourceUrls).toContain(
      "https://github.com/jedisct1/libsodium/releases/tag/1.0.23-RELEASE",
    );
  });

  it("identifies only cited sources as checked and validates the enriched dataset", () => {
    for (const entry of Object.values(ALGORITHM_PROVENANCE)) {
      if (!entry.sourceReview) continue;
      const citedUrls = new Set(entry.sources.map((source) => source.url));
      expect(entry.sourceReview.sourceUrls.length).toBeGreaterThan(0);
      for (const url of entry.sourceReview.sourceUrls) expect(citedUrls.has(url)).toBe(true);
    }
    expect(validateAlgorithms(dataset)).toEqual([]);
    const invalid = dataset.map((entry, index) => index === 0
      ? { ...entry, sourceReview: { checkedAt: "invalid", scope: "", sourceUrls: [] } }
      : entry);
    const errors = validateAlgorithms(invalid);
    expect(errors.some((error) => error.includes("sourceReview.checkedAt"))).toBe(true);
    expect(errors.some((error) => error.includes("sourceReview.scope"))).toBe(true);
    expect(errors.some((error) => error.includes("sourceReview.sourceUrls"))).toBe(true);
  });

  it("aggregates partial coverage without moving the broader review window", () => {
    const snapshot = summarizeReviewWindow(dataset);
    expect(snapshot.latest).toBe("2026-09-17");
    expect(snapshot.latestSourceReview).toBe("2026-12-26");
    expect(snapshot.sourceReviewCoverage).toBe(46);
    expect(snapshot.sourceReviewCoverage).toBeLessThan(snapshot.coverage);
  });

  it("shows the two different dates in the site footer", () => {
    render(<FooterShell trustSnapshot={summarizeReviewWindow(dataset)} />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("Selected sources checked December 2026");
    expect(footer).toHaveTextContent("Records reviewed September 2026");
  });

  it("keeps source-check scope and URLs in comparison exports", () => {
    const algorithms = dataset.filter((entry) => entry.id === "mldsa44");
    const rows = buildRows("signature");
    for (const exported of [exportToCSV(rows, algorithms), exportToMarkdown(rows, algorithms)]) {
      expect(exported).toContain("Selected sources checked");
      expect(exported).toContain("2026-12-26");
      expect(exported).toContain("September 2026");
      expect(exported).toContain("https://github.com/jedisct1/libsodium/releases/tag/1.0.23-RELEASE");
    }
  });
});
