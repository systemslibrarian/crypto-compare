import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ArchitectureChecklist from "@/components/ArchitectureChecklist";
import { DATASET_VERSION } from "@/lib/datasetVersion";
import { ADVISORY_REVIEWED_AT } from "@/data/securityAdvisories";

describe("Architecture checklist advisory export", () => {
  it("preserves completed migration checks and the dated policy context in copied Markdown", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<ArchitectureChecklist />);

    fireEvent.click(screen.getByRole("checkbox", { name: /key establishment and signature authentication have separate PQ migration plans/i }));
    fireEvent.click(screen.getByRole("button", { name: /copy as markdown/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    const report = writeText.mock.calls[0][0] as string;

    expect(report).toContain("- [x] **Key establishment and signature authentication have separate PQ migration plans**");
    expect(report).toContain("A hybrid KEM does not upgrade authentication");
    expect(report).toContain(`Dataset: ${DATASET_VERSION}`);
    expect(report).toContain(`Advisory reviewed: ${ADVISORY_REVIEWED_AT}`);
    expect(report).toContain("March 15, 2027");
    expect(report).toContain("Locally trusted private PKIs are excluded");
    expect(report).toContain("P-256 leaf keys remain accepted under this rule");
    expect(report).toContain("not a confirmed list of broken algorithms");
    expect(report).toContain("https://blog.google/security/keeping-https-connections-safe-in-chrome/");
    expect(report).toContain("https://www.nist.gov/pqc/");
  });
});
