"use client";

import Link from "next/link";
import { summarizeReviewWindow } from "@/lib/trust";
import { ALGORITHMS } from "@/data/algorithms";
import { withProvenance } from "@/lib/dataset";
import { formatReviewDate } from "@/components/ui";
import { DATASET_VERSION } from "@/lib/datasetVersion";
import { ADVISORY_REVIEWED_AT } from "@/data/securityAdvisories";
import { ALGORITHM_COUNT, CATEGORY_COUNT } from "@/lib/siteStats";

const snapshot = summarizeReviewWindow(withProvenance(ALGORITHMS));

export default function AboutView() {
  return (
    <div
      style={{
        background: "var(--color-bg)",
        color: "var(--color-text)",
        minHeight: "100vh",
        fontFamily: "var(--font-ibm-plex-sans), 'IBM Plex Sans', -apple-system, sans-serif",
        lineHeight: 1.6,
      }}
    >
      <div
        style={{
          height: "3px",
          background:
            "linear-gradient(90deg, #3b82f6 0%, #06b6d4 12%, #8b5cf6 24%, #f59e0b 36%, #10b981 48%, #ec4899 60%, #ef4444 72%, #6366f1 84%, #3b82f6 100%)",
        }}
        aria-hidden="true"
      />

      <div style={{ maxWidth: "820px", margin: "0 auto", padding: "0 24px" }}>
        <header style={{ borderBottom: "1px solid var(--color-border)", padding: "20px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 700,
                  fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                  letterSpacing: "-0.5px",
                  color: "var(--color-text)",
                }}
              >
                <span style={{ color: "var(--color-accent-blue)" }}>◈ crypto</span>::compare
              </span>
            </Link>
            <Link
              href="/"
              style={{
                background: "var(--color-bg-control)",
                color: "var(--color-text-body)",
                border: "1px solid var(--color-border-muted)",
                borderRadius: "7px",
                padding: "10px 14px",
                fontSize: "13px",
                fontWeight: 600,
                textDecoration: "none",
                fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                minHeight: "44px",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              ← Algorithm Reference
            </Link>
          </div>
          <div style={{ marginTop: "14px" }}>
            <h1
              style={{
                margin: "0 0 6px",
                fontSize: "26px",
                fontWeight: 700,
                fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                letterSpacing: "-0.5px",
                color: "var(--color-text-heading)",
              }}
            >
              About &amp; Methodology
            </h1>
            <p style={{ margin: 0, fontSize: "15px", color: "var(--color-text-muted)" }}>
              What this is, who it&apos;s for, how the data is sourced, and what it is not.
            </p>
          </div>
        </header>

        <main style={{ padding: "32px 0 64px", fontSize: "15px", color: "var(--color-text-body)" }}>
          <Callout>
            <strong>This is an educational reference, not a substitute for a cryptographic review.</strong> Use it to
            shortlist and understand algorithms — then validate any production decision against current standards, your
            own threat model, and, for high-stakes systems, a qualified cryptographer.
          </Callout>

          <Section title="What it is">
            <p>
              crypto::compare is a curated, side-by-side reference for{" "}
              <strong>{ALGORITHM_COUNT} cryptographic algorithms</strong> across {CATEGORY_COUNT} categories — symmetric encryption,
              KEMs, signatures, hashes, KDFs, MACs, threshold and multi-party schemes, and more. Every entry carries
              security estimates, recommendation level, known attacks, deployment notes, and primary-source citations.
              It pairs with companion tools: an algorithm <Link href="/advisor" style={linkStyle}>advisor</Link>,{" "}
              <Link href="/safe-defaults" style={linkStyle}>safe defaults</Link>,{" "}
              <Link href="/migrate" style={linkStyle}>migration guides</Link>,{" "}
              <Link href="/implementations" style={linkStyle}>implementation maps</Link>, and{" "}
              <Link href="/labs" style={linkStyle}>interactive labs</Link>.
            </p>
          </Section>

          <Section title="Who it's for">
            <p>
              Engineers, architects, and students who need to <em>choose</em> cryptography — not implement primitives
              from scratch. If you are deciding &ldquo;which KEM,&rdquo; &ldquo;is PBKDF2 still acceptable,&rdquo; or
              &ldquo;what does a post-quantum migration look like,&rdquo; this is built for you.
            </p>
          </Section>

          <Section title="Threat model &amp; scope">
            <ul style={ulStyle}>
              <li>
                Recommendations assume a <strong>standard adversary</strong>: a well-resourced attacker bounded by
                publicly known cryptanalysis, including a future large-scale quantum computer for post-quantum labels.
                They do not model nation-state implementation backdoors, supply-chain compromise, or physical coercion.
              </li>
              <li>
                Security estimates reflect <strong>known attacks and public literature</strong> at review time. They are
                guidance, not certification, and can change as cryptanalysis advances.
              </li>
              <li>
                Scope is <strong>algorithm selection and tradeoffs</strong> — not protocol design, key management
                operations, or constant-time implementation, each of which can undo a sound algorithm choice.
              </li>
            </ul>
          </Section>

          <Section title="How the data is sourced &amp; verified">
            <p>
              Every algorithm cites <strong>primary sources</strong> — NIST FIPS/SP, IETF RFCs, ISO, CRYPTREC, KPQC,
              GB/T, GOST, DSTU, and peer-reviewed Eurocrypt/CRYPTO proceedings. A build-time check rejects entries
              lacking primary-source citations, and a separate job keeps the linked{" "}
              <Link href="/labs" style={linkStyle}>interactive labs</Link> in sync with the live catalog. The dataset and
              its full provenance are open source. The current catalog contains {snapshot.totalCitations} citation
              records across {snapshot.uniqueSources} unique source URLs.
            </p>
          </Section>

          <Section title="Current advisories and evidence">
            <p>We separate published attack estimates, formal standards status, deployment restrictions, and precautionary migration recommendations. An advisory can change a recommendation before a public exploit exists. It does not supply an invented security-bit estimate or establish that every related construction is broken.</p>
            <p>Read the <Link href="/advisories" style={linkStyle}>December 2026 advisory and primary sources</Link>. Scope matters: CA-chain policy, endpoint authentication, hybrid key agreement, and symmetric encryption require separate assessments.</p>
          </Section>

          <Section title="December 2026 source update">
            <p>Checked December 26, 2026. This refresh records scoped checks for 48 algorithm entries and an API/documentation review of all 58 implementation mappings. It covers publication status, exact parameter profiles, serialization lengths, official implementation guidance and release references.</p>
            <ul style={ulStyle}>
              <li><a href="https://csrc.nist.gov/pubs/ir/8547/final" style={linkStyle}>NIST IR 8547</a> is now a final transition report, published October 27, 2026.</li>
              <li><a href="https://csrc.nist.gov/files/pubs/sp/800/232/final/docs/sp800-232-potential-updates.pdf" style={linkStyle}>Ascon potential errata</a> was updated December 7. The proposed editorial corrections leave the algorithm specifications unchanged.</li>
              <li><a href="https://csrc.nist.gov/pubs/sp/800/185/r1/ipd" style={linkStyle}>SP 800-185 Rev. 1</a> is an October draft proposing streaming interfaces. The existing final KMAC standard remains distinct.</li>
              <li><a href="https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization" style={linkStyle}>NIST&apos;s current status pages</a> still show HQC awaiting a final FIPS and FN-DSA / FIPS 206 in development.</li>
              <li><a href="https://csrc.nist.gov/Projects/cryptographic-module-validation-program/fips-140-3-ig-announcements" style={linkStyle}>CMVP updates</a> add and clarify SP 800-90C implementation guidance for random-bit generators.</li>
              <li>Corrected bare block-cipher authentication and nonce metadata, SNOW-V publication filters, FrodoKEM and HQC sizes, signature-profile labels, and unsupported generic LMS/HSS sizes.</li>
              <li>Corrected library API names and deployment examples. The <a href="https://github.com/systemslibrarian/crypto-compare/blob/main/docs/source-review-2026-12-26.md" style={linkStyle}>review record</a> explains the corrections and their primary sources.</li>
              <li><a href="https://github.com/jedisct1/libsodium.js/releases/tag/0.9.0" style={linkStyle}>libsodium-wrappers 0.9.0</a> is checked separately from native libsodium.</li>
              <li>Release references now include <a href="https://cryptography.io/en/stable/changelog/" style={linkStyle}>cryptography 51.0.1</a>, <a href="https://go.dev/doc/devel/release?go=1.27" style={linkStyle}>Go 1.27.5</a>, and <a href="https://www.bouncycastle.org/resources/new-release-bouncy-castle-java-1-87/" style={linkStyle}>Bouncy Castle 1.87</a>. The <a href="https://github.com/jedisct1/libsodium/releases/tag/1.0.23-RELEASE" style={linkStyle}>libsodium 1.0.23 release</a> documents native ML-DSA-44 and SLH-DSA-SHA2-128s support; individual bindings need their own availability check.</li>
            </ul>
          </Section>

          <Section title="Update cadence &amp; freshness">
            <p>
              Each algorithm&apos;s <code>lastReviewed</code> date records its broader source verification.
              The broader record-review window is {formatReviewDate(snapshot.earliest)} to {formatReviewDate(snapshot.latest)}.
              Selected standards and official implementation sources were checked on {snapshot.latestSourceReview} for {snapshot.sourceReviewCoverage} entries.
              Each refreshed entry identifies its check scope and the exact sources checked. Original publication dates and broader record-review dates are retained.
              Dataset v{DATASET_VERSION} also includes a targeted advisory reviewed on {ADVISORY_REVIEWED_AT};
              that date does not represent a fresh audit of all {snapshot.coverage} entries. Advisory dates,
              scope, and primary sources travel separately with recommendations and exports.
            </p>
            <p style={{ marginTop: "10px" }}>
              <strong>What that review is and is not:</strong> it is primary-source documentation review with explicit scope, not an expert cryptographer&apos;s sign-off or runtime audit of every library. Automated freshness checks flag entries
              older than 120 days so reviews don&apos;t silently lapse. Major cryptanalytic disclosures, official guidance, and deployment-policy changes trigger an immediate targeted review regardless of record age. Treat research-grade entries as a prompt to
              verify more aggressively against your own threat model.
            </p>
          </Section>

          <Section title="What it is not">
            <ul style={ulStyle}>
              <li>Not a crypto library — do not copy parameters into production without verifying against current standards.</li>
              <li>Not a compliance attestation or a security audit of your system.</li>
              <li>Not exhaustive — niche, deprecated, or regional schemes may be missing or summarized.</li>
            </ul>
          </Section>

          <Section title="Source &amp; contributions">
            <p>
              The project is open source. Corrections, citations, and new algorithms are welcome via pull request.
            </p>
            <p style={{ marginTop: "10px" }}>
              <a href="https://github.com/systemslibrarian/crypto-compare" target="_blank" rel="noopener noreferrer" style={linkStyle}>
                Source &amp; dataset on GitHub ↗
              </a>
              {" · "}
              <a href="https://github.com/systemslibrarian/crypto-compare/blob/main/SECURITY.md" target="_blank" rel="noopener noreferrer" style={linkStyle}>
                Security policy ↗
              </a>
              {" · "}
              <a href="https://crypto-lab.systemslibrarian.dev/" target="_blank" rel="noopener noreferrer" style={linkStyle}>
                Interactive lab catalog ↗
              </a>
            </p>
          </Section>
        </main>
      </div>
    </div>
  );
}

const linkStyle = { color: "var(--color-text-accent-bright)", textDecoration: "none" } as const;
const ulStyle = { margin: "0", paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "8px" } as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: "28px" }}>
      <h2
        style={{
          margin: "0 0 10px",
          fontSize: "18px",
          fontWeight: 700,
          color: "var(--color-text-heading)",
          fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
        }}
      >
        {title}
      </h2>
      <div style={{ color: "var(--color-text-muted)", lineHeight: 1.7 }}>{children}</div>
    </section>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="note"
      style={{
        background: "var(--color-bg-card)",
        border: "1px solid var(--color-border-subtle)",
        borderLeft: "3px solid var(--color-accent-blue)",
        borderRadius: "10px",
        padding: "16px 18px",
        marginBottom: "28px",
        color: "var(--color-text-body)",
        lineHeight: 1.7,
      }}
    >
      {children}
    </div>
  );
}
