import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DecisionFlowchart, { buildJustificationReport, DECISION_TREE } from "@/components/DecisionFlowchart";
import { ALGORITHMS } from "@/data/algorithms";
import { ALGORITHM_PROVENANCE } from "@/data/provenance";
import { DATASET_VERSION } from "@/lib/datasetVersion";
import { resolveAdvisorChoicePath } from "@/lib/advisorEngine";

describe("Decision flowchart report", () => {
  afterEach(cleanup);

  it("exports the canonical URL and the choices that produced the result", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <DecisionFlowchart
        onNavigate={() => {}}
        algorithms={ALGORITHMS}
        provenance={ALGORITHM_PROVENANCE}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /encrypt data with a shared key/i }));
    fireEvent.click(screen.getByRole("button", { name: /fips.*approved implementation/i }));
    fireEvent.click(screen.getByRole("button", { name: /yes.*uniqueness is enforced/i }));
    fireEvent.click(screen.getByRole("button", { name: /copy as markdown/i }));

    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    const report = writeText.mock.calls[0][0] as string;

    expect(report).toContain("https://crypto-compare.systemslibrarian.dev/");
    expect(report).not.toContain("systemslubrarian");
    expect(report).toMatch(/\*\*Generated \(UTC\)\*\*: \d{4}-\d{2}-\d{2}T/);
    expect(report).toContain(`**Dataset**: ${DATASET_VERSION}`);
    expect(report).toContain("**Ruleset**: 2026.12.1");
    expect(report).toContain("**Advisory Review**: 2026-12-12");
    expect(report).not.toContain("## Current Security Advisory");
    expect(report).toContain("**Decision ID**: start.1/symmetric.1/symmetric_fips.1");
    expect(report).toContain("?advisor=start.1%2Csymmetric.1%2Csymmetric_fips.1");
    expect(report).toContain("**Q**: What do you need to do?");
    expect(report).toContain("**A** [start.1]: Encrypt data with a shared key");
    expect(report).toContain("**Q**: What is the deployment context?");
    expect(report).toContain("**A** [symmetric.1]: A FIPS/NIST-approved implementation is required");
    expect(report).toContain("**Q**: Can the system guarantee a unique 96-bit nonce");
    expect(report).toContain("**A** [symmetric_fips.1]: Yes — uniqueness is enforced and monitored");
    expect(report).not.toContain("**A**: —");
  });

  it("shows a conditional compatibility choice and retains its advisory in the copied report", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<DecisionFlowchart onNavigate={() => {}} algorithms={ALGORITHMS} provenance={ALGORITHM_PROVENANCE} />);

    fireEvent.click(screen.getByRole("button", { name: /establish a shared secret/i }));
    fireEvent.click(screen.getByRole("button", { name: /classical-only compatibility with existing peers/i }));

    expect(screen.queryByText("Recommended profile")).not.toBeInTheDocument();
    for (const label of screen.getAllByText("Conditional compatibility choice")) {
      expect(label).toHaveStyle({ color: "var(--color-badge-yellow-text)" });
    }
    expect(screen.getByRole("complementary", { name: "Current cryptography advisory" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /copy as markdown/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    const report = writeText.mock.calls[0][0] as string;
    expect(report).toContain("## Conditional compatibility choice");
    expect(report).toContain("## Current Security Advisory");
    expect(report).toContain("2026-12-12");
    expect(report).toContain("Scope:");
    expect(report).toContain("not a confirmed list of broken algorithms");
    expect(report).toContain("do not name the affected algorithms or establish revised attack costs");
    expect(report).toContain("https://openai.com/index/joint-statement-recent-advances-cryptography/");
    expect(report).toContain("https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security");
    expect(report).not.toContain("Chrome public trust chains with P-256 CA keys");
  });

  it.each([
    ["Ed25519", ["start.3", "sig.1"], "Conditional compatibility choice"],
    ["ECIES", ["start.13", "asymmetric.2", "asymmetric_ec.1"], "Conditional compatibility choice"],
    ["SM2", ["start.13", "asymmetric.2", "asymmetric_ec.2"], "Conditional compatibility choice"],
    ["FROST", ["start.15", "threshold_sig.1"], "Parameter review required"],
    ["GG20", ["start.15", "threshold_sig.2", "threshold_ecdsa.1"], "Parameter review required"],
    ["DKLS23", ["start.15", "threshold_sig.2", "threshold_ecdsa.2"], "Parameter review required"],
    ["BLS threshold", ["start.15", "threshold_sig.3"], "Parameter review required"],
  ])("exports %s as a conditional decision with its source context", (_label, choices, heading) => {
    const choiceIds = choices as string[];
    const resolved = resolveAdvisorChoicePath(DECISION_TREE, choiceIds);
    const report = buildJustificationReport(resolved.result!, resolved.history, ALGORITHMS, ALGORITHM_PROVENANCE, DECISION_TREE, choiceIds);
    expect(report).toContain(`## ${heading}`);
    expect(report).not.toContain("## Recommended profile");
    expect(report).toContain("## Current Security Advisory");
    expect(report).toContain("Scope:");
    expect(report).toContain("Action:");
    expect(report).toContain("Limits:");
    expect(report).toContain("https://www.nist.gov/pqc/");
    expect(report).toContain("published baselines");
  });

  it("preserves the exact scope and planned date when exporting the P-256 CA advisory", () => {
    const report = buildJustificationReport(
      { algo: "NIST P-256", id: "p256", category: "curve", reason: "Review the actual operation and trust chain." },
      [], ALGORITHMS, ALGORITHM_PROVENANCE, {},
    );
    expect(report).toContain("2027-03-15T00:00:00Z");
    expect(report).toContain("Locally trusted private PKIs are excluded");
    expect(report).toContain("P-256 leaf keys remain accepted under this rule");
    expect(report).toContain("https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o");
    expect(report).toContain("not a prohibition on every P-256 operation");
  });

  it("renders design review in caution styling and exports next steps without inventing a selected algorithm", () => {
    render(<DecisionFlowchart onNavigate={() => {}} algorithms={ALGORITHMS} provenance={ALGORITHM_PROVENANCE} />);
    fireEvent.click(screen.getByRole("button", { name: /encrypt for a recipient/i }));
    fireEvent.click(screen.getByRole("button", { name: /new deployment or an uncertain profile/i }));
    expect(screen.getByText("Security review required")).toHaveStyle({ color: "var(--color-badge-yellow-text)" });
    expect(screen.queryByText("Recommended profile")).not.toBeInTheDocument();

    const choices = ["start.13", "asymmetric.3"];
    const resolved = resolveAdvisorChoicePath(DECISION_TREE, choices);
    const report = buildJustificationReport(resolved.result!, resolved.history, ALGORITHMS, ALGORITHM_PROVENANCE, DECISION_TREE, choices);
    expect(report).toContain("**Outcome**: Security review required");
    expect(report).not.toContain("**Algorithm**:");
    expect(report).toContain("## Required Next Steps");
    expect(report).toContain("recipient authentication");
    expect(report).toContain("downgrade behavior");
    expect(report).toContain("**Published**: 2026-12-02; **Reviewed**: 2026-12-12");
    expect(report).toContain("**Scope**:");
    expect(report).toContain("https://www.nist.gov/pqc/");
  });
});
