import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ALGORITHMS } from "@/data/algorithms";
import { ALGORITHM_ADVISORY_CONTEXT, SECURITY_ADVISORIES, getAlgorithmAdvisories, getAlgorithmAdvisoryText } from "@/data/securityAdvisories";
import { withProvenance } from "@/lib/dataset";
import { filterAlgorithms } from "@/lib/filterAlgorithms";
import { getAssuranceProfile } from "@/lib/assurance";
import { buildRows, exportToCSV, exportToJSON, exportToMarkdown } from "@/lib/comparison";
import AlgoCardDetails from "@/components/AlgoCardDetails";
import SecurityAdvisoryNotice from "@/components/SecurityAdvisoryNotice";

function algorithm(id: string) {
  const value = withProvenance(ALGORITHMS).find((entry) => entry.id === id);
  if (!value) throw new Error(`Missing ${id}`);
  return value;
}

describe("December advisory propagation", () => {
  it("associates only real records and resolves every advisory reference", () => {
    for (const [id, context] of Object.entries(ALGORITHM_ADVISORY_CONTEXT)) {
      expect(ALGORITHMS.some((entry) => entry.id === id), id).toBe(true);
      for (const advisoryId of context.advisoryIds) {
        expect(SECURITY_ADVISORIES.some((advisory) => advisory.id === advisoryId), advisoryId).toBe(true);
      }
      expect(algorithm(id).advisoryReviewedAt).toBe("2026-12-12");
    }
  });

  it("does not spread a curve advisory to symmetric primitives, sharing privacy, or PQ algorithms", () => {
    for (const id of ["aes256gcm", "sha256", "hkdf", "hmac_sha256", "shamir", "additive_sharing", "mlkem768", "mldsa65", "zk_stark"]) {
      expect(getAlgorithmAdvisories(id), id).toEqual([]);
      expect(algorithm(id).advisoryContext, id).toBeUndefined();
    }
    expect(getAlgorithmAdvisoryText("pedersen_vss")).toContain("binding assumption");
  });

  it("removes standalone 25519 from Reviewed Defaults while retaining PQ choices and compatibility records", () => {
    const options = {
      category: "curve" as const, globalSearch: true, showDefaults: true,
      favoritesOnly: false, favorites: [], search: "", pqOnly: false,
      standardOnly: true, nistOnly: false, deployedOnly: false, country: "all", sortBy: "name" as const,
    };
    const ids = filterAlgorithms(withProvenance(ALGORITHMS), options).map((entry) => entry.id);
    expect(ids).not.toContain("curve25519");
    expect(ids).not.toContain("ed25519");
    expect(ids).toContain("mlkem768");
    expect(ids).toContain("mldsa65");
    expect(filterAlgorithms(withProvenance(ALGORITHMS), { ...options, showDefaults: false }).map((entry) => entry.id)).toContain("curve25519");
  });

  it("retains published numerical baselines and distinguishes them from current advice", () => {
    for (const [id, baseline] of Object.entries({ p256: 128, curve25519: 128, ed25519: 128, p384: 192, p521: 256, bn254: 100, bls12_381_curve: 128 })) {
      expect(algorithm(id).securityBits, id).toBe(baseline);
      expect(algorithm(id).pqSecurityBits, id).toBe(0);
    }
    expect(getAssuranceProfile(algorithm("p256")).metrics[0].label).toBe("Published classical baseline");
    expect(getAssuranceProfile(algorithm("p256")).caveat).toContain("do not establish a replacement attack-cost estimate");
  });

  it("preserves the CA policy's dates, private-PKI exception, and leaf-key scope", () => {
    const text = getAlgorithmAdvisoryText("p256");
    expect(text).toContain("2027-03-15T00:00:00Z");
    expect(text).toContain("Published: 2026-12-03; reviewed: 2026-12-12");
    expect(text).toContain("Locally trusted private PKIs are excluded");
    expect(text).toContain("P-256 leaf keys remain accepted");
    expect(text).toContain("Chrome Root Store");
    expect(text).toContain("not a confirmed list of broken algorithms");
  });

  it("keeps the full advisory in CSV, Markdown, and JSON without breaking Markdown rows", () => {
    const records = [algorithm("p256"), algorithm("p384")];
    const rows = buildRows("curve");
    const outputs = [exportToCSV(rows, records), exportToMarkdown(rows, records), exportToJSON(rows, records)];
    for (const output of outputs) {
      expect(output).toContain("Current Advisory");
      expect(output).toContain("2026-12-12");
      expect(output).toContain("Locally trusted private PKIs are excluded");
      expect(output).toContain("https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o");
    }
    expect(outputs[1].split("\n")).toHaveLength(rows.length + 2);
    const parsed = JSON.parse(outputs[2]);
    expect(parsed[0]["Current Advisory"]).toContain("deployment-policy");
    expect(parsed[1]["Current Advisory"]).not.toContain("chrome-p256-ca-2027-03");
  });

  it("carries the advisory and source review separately in a copied recommendation", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const record = algorithm("p256");
    render(<AlgoCardDetails algo={record} assurance={getAssuranceProfile(record)} implementationCount={0} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy P-256 recommendation summary to clipboard" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    const text = writeText.mock.calls[0][0] as string;
    expect(text).toContain("Dataset: v");
    expect(text).toContain(`source review: ${record.lastReviewed}`);
    expect(text).toContain("advisory reviewed 2026-12-12");
    expect(text).toContain("P-256 leaf keys remain accepted");
    expect(text).toContain("Source:");
  });

  it("shows a compact warning for an affected record and none for AES", () => {
    const { rerender } = render(<SecurityAdvisoryNotice algorithmId="p256" compact />);
    expect(screen.getByText("Prioritize migration")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Advisory reviewed/ })).toHaveAttribute("href", "/advisories/");
    rerender(<SecurityAdvisoryNotice algorithmId="aes256gcm" compact />);
    expect(screen.queryByLabelText("Current cryptography advisory")).not.toBeInTheDocument();
  });
});
