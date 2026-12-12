import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SafeDefaultsView from "@/components/SafeDefaultsView";
import { DATASET_VERSION } from "@/lib/datasetVersion";
import { ADVISORY_REVIEWED_AT } from "@/data/securityAdvisories";

function defaultCard(name: string) {
  const heading = screen.getByRole("heading", { name });
  const card = heading.parentElement?.parentElement;
  expect(card).not.toBeNull();
  return within(card as HTMLElement);
}

describe("Safe Defaults", () => {
  it("describes the AES-GCM plaintext cap as a per-invocation limit", () => {
    render(<SafeDefaultsView />);

    const heading = screen.getByRole("heading", { name: "Symmetric encryption" });
    const card = heading.parentElement?.parentElement;
    expect(card).not.toBeNull();

    fireEvent.click(within(card as HTMLElement).getByRole("button", { name: /details, pitfalls/i }));

    expect(within(card as HTMLElement).getByText(/per-invocation limit/i)).toBeInTheDocument();
    expect(within(card as HTMLElement).getByText(/per-key invocation and forgery budgets separately/i)).toBeInTheDocument();
    expect(within(card as HTMLElement).queryByText(/under a single key without re-keying/i)).not.toBeInTheDocument();
  });

  it("places supported PQ profiles ahead of classical compatibility exceptions", () => {
    render(<SafeDefaultsView />);
    const signatures = defaultCard("Digital signatures");
    expect(signatures.getByRole("link", { name: /ML-DSA or SLH-DSA in a supported signature profile/i })).toHaveAttribute("href", "/?sel=mldsa65&from=advisor");
    expect(signatures.getByText(/Classical signatures: compatibility exception/i)).toBeInTheDocument();
    expect(signatures.queryByRole("link", { name: /^✅ Ed25519$/ })).not.toBeInTheDocument();

    const keyExchange = defaultCard("Key exchange");
    expect(keyExchange.getByRole("link", { name: /ML-KEM in a supported, reviewed protocol profile/i })).toBeInTheDocument();
    expect(keyExchange.queryByRole("link", { name: /^✅ X25519$/ })).not.toBeInTheDocument();
    expect(keyExchange.getByRole("complementary", { name: "Current cryptography advisory" })).toBeInTheDocument();
  });

  it("preserves review dates, sources, uncertainty, and authentication scope in copied advice", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<SafeDefaultsView />);
    fireEvent.click(defaultCard("Digital signatures").getByRole("button", { name: /copy recommendation/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    const advice = writeText.mock.calls[0][0] as string;

    expect(advice).toContain(`**Dataset**: ${DATASET_VERSION}`);
    expect(advice).toContain(`**Advisory reviewed**: ${ADVISORY_REVIEWED_AT}`);
    expect(advice).toMatch(/\*\*Algorithm source review dates\*\*: \d{4}-\d{2}-\d{2}/);
    expect(advice).toContain("### Current advisory");
    expect(advice).toContain("not a confirmed list of broken algorithms");
    expect(advice).toContain("do not name the affected algorithms or establish revised attack costs");
    expect(advice).toContain("Hybrid key agreement does not itself provide post-quantum authentication");
    expect(advice).toContain("https://openai.com/index/joint-statement-recent-advances-cryptography/");
    expect(advice).toContain("https://csrc.nist.gov/pubs/fips/204/final");
    expect(advice).toContain("### Sources");
  });

  it("copies Chrome's planned CA policy with its exclusions rather than a blanket P-256 ban", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<SafeDefaultsView />);
    fireEvent.click(defaultCard("Web / API transport").getByRole("button", { name: /copy recommendation/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    const advice = writeText.mock.calls[0][0] as string;

    expect(advice).toContain("2027-03-15T00:00:00Z");
    expect(advice).toContain("Locally trusted private PKIs are excluded");
    expect(advice).toContain("P-256 leaf keys remain accepted under this rule");
    expect(advice).toContain("not a prohibition on every P-256 operation");
    expect(advice).toContain("https://www.rfc-editor.org/rfc/rfc8446");
    expect(advice).toContain("https://blog.google/security/keeping-https-connections-safe-in-chrome/");
  });

  it("keeps the curve advisory out of a standalone symmetric-primitive recommendation", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<SafeDefaultsView />);
    const card = defaultCard("Symmetric encryption");
    expect(card.queryByRole("complementary", { name: "Current cryptography advisory" })).not.toBeInTheDocument();
    fireEvent.click(card.getByRole("button", { name: /copy recommendation/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    expect(writeText.mock.calls[0][0]).toContain("No December curve advisory is attached to this primitive");
    expect(writeText.mock.calls[0][0]).not.toContain("Prioritize migration");
  });
});
