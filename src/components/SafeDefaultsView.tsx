"use client";

import Link from "next/link";
import { useState } from "react";
import { useCopiedFlag } from "@/lib/useCopiedFlag";
import { DATASET_VERSION } from "@/lib/datasetVersion";
import { ALGORITHM_PROVENANCE } from "@/data/provenance";
import { ADVISORY_REVIEWED_AT, getAlgorithmAdvisoryText } from "@/data/securityAdvisories";
import SecurityAdvisoryNotice from "@/components/SecurityAdvisoryNotice";

type SafeDefault = {
  id: string;
  useCase: string;
  recommendation: string;
  secondary: string;
  algorithmId: string;
  secondaryAlgorithmId?: string;
  advisoryAlgorithmId?: string;
  href?: string;
  sources?: { label: string; url: string }[];
  why: string;
  whenNotAppropriate: string;
  commonMistakes: string[];
  wrongChoiceConsequence: string;
};

const SAFE_DEFAULTS: SafeDefault[] = [
  {
    id: "password-storage",
    useCase: "Password storage",
    recommendation: "Argon2id",
    secondary: "scrypt as fallback",
    algorithmId: "argon2id",
    secondaryAlgorithmId: "scrypt_pw",
    why: "Memory-hard password hashing raises attacker cost materially after database compromise. Argon2id balances resistance to GPU cracking and side-channel leakage; the actual cost advantage depends on the parameters and attacker hardware.",
    whenNotAppropriate: "When the target platform cannot allocate the required memory (e.g., extremely constrained embedded devices). When the applicable FIPS policy requires a validated password-based derivation implementation, use the required PBKDF2 profile through an applicable validated module and configuration; bcrypt is not a FIPS-approved substitute.",
    commonMistakes: [
      "Setting memory cost too low — defeats the purpose of memory hardness. OWASP recommends at least 19 MiB for Argon2id.",
      "Using Argon2d instead of Argon2id — Argon2d is vulnerable to side-channel attacks in multi-tenant environments.",
      "Storing the raw hash without the algorithm parameters — makes future cost tuning impossible without forcing all users to reset passwords.",
    ],
    wrongChoiceConsequence: "Using a fast hash such as SHA-256 or MD5 for password storage lets attackers test guesses far more cheaply than a properly tuned password hash after a database breach.",
  },
  {
    id: "symmetric-encryption",
    useCase: "Symmetric encryption",
    recommendation: "AES-256-GCM",
    secondary: "XChaCha20-Poly1305 if nonce management is hard",
    algorithmId: "aes256gcm",
    secondaryAlgorithmId: "xchacha20poly",
    why: "AES-256-GCM provides authenticated encryption (AEAD) — confidentiality and integrity in a single operation. Hardware acceleration (AES-NI) makes it extremely fast on modern processors. NIST standardized and universally supported.",
    whenNotAppropriate: "When hardware AES acceleration is unavailable and constant-time software implementation is critical. When random nonce generation at high message volume risks nonce collision (the 96-bit GCM nonce limits safe random usage to ~2³² messages per key).",
    commonMistakes: [
      "Reusing a nonce with the same key — completely destroys GCM's authentication and can leak the authentication key (GHASH key), allowing forgery.",
      "Using AES-GCM without verifying the authentication tag before processing plaintext — enables chosen-ciphertext attacks.",
      "Encrypting a single plaintext longer than 2³⁹ − 256 bits (~64 GiB − 32 bytes) in one GCM invocation — this exceeds the SP 800-38D per-invocation limit. Track per-key invocation and forgery budgets separately.",
    ],
    wrongChoiceConsequence: "Using AES-CBC without authentication allows padding oracle attacks that recover full plaintext. Using ECB mode leaks structural patterns in the data.",
  },
  {
    id: "authenticated-messaging",
    useCase: "Authenticated messaging",
    recommendation: "Maintained messaging protocol with PQ/hybrid key establishment",
    secondary: "Verify identity authentication and ratchet coverage separately",
    algorithmId: "mlkem768",
    secondaryAlgorithmId: "mldsa65",
    advisoryAlgorithmId: "curve25519",
    href: "/migrate",
    sources: [{ label: "Signal PQXDH specification", url: "https://signal.org/docs/specifications/pqxdh/" }],
    why: "Use a maintained implementation of a published messaging protocol with supported post-quantum or hybrid key establishment. Its authentication, transcript binding, key schedule, ratchet, and downgrade policy must work together. A list of AEAD, curve, and KDF primitives does not define authenticated messaging; a PQ KEM also does not replace identity authentication.",
    whenNotAppropriate: "If peers lack a compatible profile, document a temporary interoperability exception and migration date. A custom combination of primitives is not a substitute for a reviewed protocol. Check whether identity signatures and each ratchet stage retain classical dependencies.",
    commonMistakes: [
      "Assuming hybrid key establishment alone prevents impersonation — verify the peer's identity and the protocol's authentication dependencies.",
      "Inventing a KEM combiner or altering a protocol's key schedule, transcript binding, or downgrade checks.",
      "Claiming forward secrecy or recovery after compromise from HKDF alone — these depend on key erasure and the protocol's fresh-secret ratchet design.",
    ],
    wrongChoiceConsequence: "Using static RSA encryption without forward secrecy means a single key compromise decrypts all past messages. Using unauthenticated encryption allows an attacker to modify messages undetected.",
  },
  {
    id: "web-api-transport",
    useCase: "Web / API transport",
    recommendation: "TLS 1.3 with supported PQ/hybrid key exchange",
    secondary: "Certificate-chain authentication requires its own migration review",
    algorithmId: "mlkem768",
    advisoryAlgorithmId: "p256",
    href: "/migrate",
    sources: [{ label: "RFC 8446 — TLS 1.3", url: "https://www.rfc-editor.org/rfc/rfc8446" }],
    why: "Use a maintained TLS implementation and its supported PQ/hybrid profile; verify the negotiated group and fallback policy. Hybrid key exchange protects key establishment under the profile's assumptions, while certificate-chain validation and handshake signatures provide authentication. Assess both independently.",
    whenNotAppropriate: "Where peers cannot negotiate the required profile, record the compatibility exception and migration plan. Chrome's announced March 15, 2027 change concerns ECDSA P-256 CA keys in chains to the Chrome Root Store; current enforcement excludes leaf keys and locally trusted private PKI. Those exclusions are not security endorsements.",
    commonMistakes: [
      "Disabling certificate validation in development and forgetting to re-enable it — turns TLS into theater.",
      "Allowing TLS 1.0/1.1 fallback for 'compatibility' — this reopens downgrade attacks that TLS 1.3 was designed to eliminate.",
      "Checking only the leaf certificate — inventory intermediate and root CA keys as well as handshake signatures and negotiated key exchange.",
    ],
    wrongChoiceConsequence: "Using TLS 1.0/1.1 exposes connections to BEAST, POODLE, and Lucky13 attacks. Using no transport encryption at all exposes every byte to any network observer.",
  },
  {
    id: "digital-signatures",
    useCase: "Digital signatures",
    recommendation: "ML-DSA or SLH-DSA in a supported signature profile",
    secondary: "Classical signatures: compatibility exception with a migration plan",
    algorithmId: "mldsa65",
    secondaryAlgorithmId: "slh_dsa",
    advisoryAlgorithmId: "ed25519",
    why: "For new systems, prefer an application-supported PQ signature profile and a vetted implementation. ML-DSA-65 is NIST security category 3, not an exact bit-strength claim; SLH-DSA offers a hash-based alternative with different size and performance costs. Retaining Ed25519 or ECDSA for compatibility requires an explicit risk decision in light of the December advisory, not an unconditional default.",
    whenNotAppropriate: "If verifiers, certificate formats, HSMs, or validation requirements do not support the selected profile, obtain a reviewed transition plan. FIPS 186-5 specifies several signature choices; it does not universally mandate P-256. P-384 or RSA-3072 may be interim choices only where the applicable policy and ecosystem support them; neither is post-quantum secure.",
    commonMistakes: [
      "Using ECDSA with a random nonce generator instead of deterministic nonces (RFC 6979) — a single weak nonce leaks the private key.",
      "Verifying signatures without checking the public key is from a trusted source — signatures prove the signer had the key, not that the signer is who you think.",
      "Adding two signatures without a specified verification policy — a hybrid assurance claim requires the profile's binding and verification rules, including both checks where required.",
    ],
    wrongChoiceConsequence: "Using RSA-1024 for signatures provides only ~80 bits of security, which is below modern minimums. Using ECDSA with poor nonce generation has led to real-world private key recovery (PlayStation 3 hack, Bitcoin wallet thefts).",
  },
  {
    id: "key-exchange",
    useCase: "Key exchange",
    recommendation: "ML-KEM in a supported, reviewed protocol profile",
    secondary: "Use the protocol's specified hybrid where supported",
    algorithmId: "mlkem768",
    secondaryAlgorithmId: "curve25519",
    advisoryAlgorithmId: "curve25519",
    why: "Prioritize a vetted ML-KEM implementation within a supported protocol, including an established hybrid profile where appropriate. A robust hybrid can retain key-establishment protection when one component fails, under its stated combiner and protocol assumptions. The peer authentication mechanism must be assessed separately. Standalone X25519 is now a compatibility exception requiring review and a migration plan.",
    whenNotAppropriate: "When the peer, protocol, hardware, or applicable policy does not support the profile, use a reviewed transition plan. Do not replace a negotiated group, invent a combiner, or switch every curve to P-384 without checking protocol support. Larger classical curves remain quantum-vulnerable.",
    commonMistakes: [
      "Using the raw X25519 shared secret without running it through a KDF like HKDF — the output is not uniformly distributed.",
      "Replacing the protocol's specified KEM combiner with a homemade concatenation, XOR, or KDF recipe.",
      "Treating a hybrid KEM as proof of authentication or forward secrecy — both depend on the complete protocol and key lifecycle.",
    ],
    wrongChoiceConsequence: "Using static RSA key exchange provides no forward secrecy — a server key compromise decrypts all past sessions. Every classical-only key exchange is vulnerable to future quantum attack via Shor's algorithm.",
  },
  {
    id: "general-hash",
    useCase: "General-purpose hash",
    recommendation: "SHA-256",
    secondary: "BLAKE3 for performance-sensitive paths",
    algorithmId: "sha256",
    secondaryAlgorithmId: "blake3",
    why: "SHA-256 is a broadly interoperable, NIST-standardized choice with hardware acceleration on many modern processors and extensive protocol support. BLAKE3's parallel design can be attractive when measured throughput on the target platform matters more than standards compatibility.",
    whenNotAppropriate: "Never use SHA-256 for password hashing — it is too fast. When SHA-2 family diversity is a concern (SHA-3 provides a completely different construction). When the application requires variable-length output (SHA-3's SHAKE variants or BLAKE3 in XOF mode are better).",
    commonMistakes: [
      "Using SHA-256 directly for password storage — fast hashes let attackers test guesses far too cheaply.",
      "Assuming SHA-256 provides authentication — hashes do not authenticate. Use HMAC-SHA-256 for message authentication.",
      "Using bare SHA-256 as a keyed authenticator — its Merkle–Damgård construction permits length extension. Use HMAC or a purpose-built MAC.",
    ],
    wrongChoiceConsequence: "Using MD5 for integrity checking is broken — practical collision attacks exist since 2004 (Xiaoyun Wang). Using SHA-1 is also collision-broken since 2017 (SHAttered attack). Both allow an attacker to create different files with the same hash.",
  },
  {
    id: "mac-integrity",
    useCase: "MAC / message integrity",
    recommendation: "HMAC-SHA-256",
    secondary: "—",
    algorithmId: "hmac_sha256",
    why: "HMAC-SHA-256 is a widely interoperable keyed authenticator standardized in FIPS 198-1 and RFC 2104. Generic quantum search changes idealized brute-force estimates, but real assurance also depends on key strength, tag length, protocol use, and implementation.",
    whenNotAppropriate: "When only a block cipher (AES) is available and no hash function is in the system — use CMAC-AES instead. When the Keccak/SHA-3 ecosystem is already in use — KMAC256 is a native alternative that avoids the HMAC wrapper.",
    commonMistakes: [
      "Comparing MACs using a non-constant-time comparison function — timing differences leak information about which bytes are correct.",
      "Using the same key for both encryption and MAC — key separation is a fundamental security principle.",
      "Truncating the MAC tag below 128 bits without understanding the collision risk — shorter tags reduce forgery resistance.",
    ],
    wrongChoiceConsequence: "Using a plain hash (SHA-256) instead of HMAC allows anyone to compute valid hashes without the key. Using CRC32 or similar checksums for integrity provides zero cryptographic security — CRCs are designed for error detection, not adversarial resistance.",
  },
];

function CopyButton({ text }: { text: string }) {
  const [copied, markCopied] = useCopiedFlag();

  function handleCopy() {
    navigator.clipboard.writeText(text).then(
      () => {
        markCopied();
      },
      () => {},
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="focusRing controlBtn"
      style={{ fontSize: "12px", padding: "6px 12px" }}
      aria-label="Copy recommendation to clipboard"
    >
      {copied ? "✓ Copied" : "📋 Copy"}
    </button>
  );
}

function DefaultCard({ item }: { item: SafeDefault }) {
  const [expanded, setExpanded] = useState(false);
  const sourceIds = [item.algorithmId, item.secondaryAlgorithmId, item.advisoryAlgorithmId]
    .filter((id): id is string => Boolean(id));
  const provenance = sourceIds.map((id) => ALGORITHM_PROVENANCE[id]).filter(Boolean);
  const sources = Array.from(new Map([
    ...provenance.flatMap((entry) => entry.sources),
    ...(item.sources ?? []),
  ].map((source) => [source.url, source])).values());
  const reviewDates = Array.from(new Set(provenance.map((entry) => entry.lastReviewed))).join(", ");
  const advisoryText = getAlgorithmAdvisoryText(item.advisoryAlgorithmId ?? item.algorithmId);

  const markdownSummary = [
    `## ${item.useCase}`,
    `**Dataset**: ${DATASET_VERSION}`,
    `**Advisory reviewed**: ${ADVISORY_REVIEWED_AT}`,
    `**Algorithm source review dates**: ${reviewDates || "Not recorded"}`,
    `**Recommendation**: ${item.recommendation}`,
    item.secondary !== "—" ? `**Secondary**: ${item.secondary}` : "",
    "",
    `**Why**: ${item.why}`,
    "",
    `**When NOT appropriate**: ${item.whenNotAppropriate}`,
    "",
    "**Common mistakes**:",
    ...item.commonMistakes.map((m) => `- ${m}`),
    "",
    `**Wrong choice consequence**: ${item.wrongChoiceConsequence}`,
    "",
    "### Current advisory",
    advisoryText || "No December curve advisory is attached to this primitive. Review any public-key dependencies in the complete protocol separately.",
    "",
    "### Sources",
    ...sources.map((source) => `- ${source.label}: ${source.url}`),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div
      id={item.id}
      style={{
        background: "var(--color-bg-card)",
        border: "1.5px solid var(--color-border)",
        borderRadius: "10px",
        padding: "22px 24px",
        transition: "border-color 0.15s",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "12px",
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: 700,
            fontFamily:
              "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
            color: "var(--color-text-heading)",
          }}
        >
          {item.useCase}
        </h3>
        <CopyButton text={markdownSummary} />
      </div>

      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginBottom: "14px",
        }}
      >
        <Link
          href={item.href ?? `/?sel=${item.algorithmId}&from=advisor`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            background: "var(--color-badge-green-bg)",
            color: "var(--color-badge-green-text)",
            border: "1px solid var(--color-badge-green-border)",
            padding: "4px 12px",
            borderRadius: "4px",
            fontSize: "14px",
            fontWeight: 700,
            fontFamily:
              "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
            textDecoration: "none",
          }}
        >
          ✅ {item.recommendation}
        </Link>
        {item.secondary !== "—" && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              background: "var(--color-badge-yellow-bg)",
              color: "var(--color-badge-yellow-text)",
              border: "1px solid var(--color-badge-yellow-border)",
              padding: "4px 12px",
              borderRadius: "4px",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            {item.secondary}
          </span>
        )}
      </div>

      <div
        style={{
          fontSize: "15px",
          color: "var(--color-text-body)",
          lineHeight: 1.7,
          marginBottom: "14px",
        }}
      >
        <strong style={{ color: "var(--color-text-accent-bright)" }}>
          Why:{" "}
        </strong>
        {item.why}
      </div>

      {item.advisoryAlgorithmId && <SecurityAdvisoryNotice algorithmId={item.advisoryAlgorithmId} compact />}

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="focusRing"
        style={{
          background: "none",
          border: "none",
          color: "var(--color-text-link)",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: 700,
          padding: "4px 0",
          marginBottom: expanded ? "12px" : "0",
          fontFamily:
            "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            fontSize: "12px",
            display: "inline-block",
            transition: "transform 0.15s",
            transform: expanded ? "rotate(90deg)" : "none",
            marginRight: "6px",
          }}
        >
          ▶
        </span>
        {expanded ? "Hide details" : "Details, pitfalls & consequences"}
      </button>

      {expanded && (
        <div
          style={{
            paddingTop: "12px",
            borderTop: "1px solid var(--color-border)",
            fontSize: "14px",
            lineHeight: 1.7,
          }}
        >
          <div style={{ marginBottom: "14px" }}>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "var(--color-badge-orange-text)",
                textTransform: "uppercase",
                letterSpacing: "0.4px",
                marginBottom: "6px",
              }}
            >
              When NOT appropriate
            </div>
            <div style={{ color: "var(--color-text-body)" }}>
              {item.whenNotAppropriate}
            </div>
          </div>

          <div style={{ marginBottom: "14px" }}>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "var(--color-badge-yellow-text)",
                textTransform: "uppercase",
                letterSpacing: "0.4px",
                marginBottom: "6px",
              }}
            >
              Common mistakes
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: "20px",
                color: "var(--color-text-body)",
              }}
            >
              {item.commonMistakes.map((m) => (
                <li key={m} style={{ marginBottom: "6px" }}>
                  {m}
                </li>
              ))}
            </ul>
          </div>

          <div style={{ marginBottom: "14px", color: "var(--color-text-muted)" }}>
            <p style={{ margin: "0 0 6px" }}>
              Dataset {DATASET_VERSION} · Advisory reviewed {ADVISORY_REVIEWED_AT} · Algorithm source reviews: {reviewDates || "not recorded"}
            </p>
            <ul style={{ margin: 0, paddingLeft: "20px" }}>
              {sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-text-link)" }}>
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: "6px",
              background: "var(--color-badge-red-bg)",
              border: "1px solid var(--color-badge-red-border)",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "var(--color-badge-red-text)",
                textTransform: "uppercase",
                letterSpacing: "0.4px",
                marginBottom: "6px",
              }}
            >
              Wrong choice consequence
            </div>
            <div style={{ color: "var(--color-accent-red-body)" }}>
              {item.wrongChoiceConsequence}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SafeDefaultsView() {

  return (
    <div className="cryptoCompareRoot">

      <div className="pageShell">
        <header
          className="headerShell"
          style={{
            borderBottom: "1px solid var(--color-border-subtle)",
            padding: "22px 0",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: "28px",
                  fontWeight: 700,
                  fontFamily:
                    "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                  letterSpacing: "-0.5px",
                }}
              >
                <Link
                  href="/"
                  style={{
                    color: "inherit",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <span className="brandMark" aria-hidden="true">
                    ◈
                  </span>
                  <span>
                    <span style={{ color: "var(--color-accent-blue)" }}>
                      crypto
                    </span>
                    ::compare
                  </span>
                </Link>
              </h1>
            </div>
            <nav
              style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
              aria-label="Page navigation"
            >
              <Link
                href="/"
                className="focusRing controlBtn"
                style={{
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  fontSize: "13px",
                  padding: "8px 14px",
                }}
              >
                ← Algorithm Browser
              </Link>
              <Link
                href="/advisor"
                className="focusRing controlBtn"
                style={{
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  fontSize: "13px",
                  padding: "8px 14px",
                }}
              >
                Decision Wizard
              </Link>
            </nav>
          </div>
        </header>

        <main
          id="main-content"
          style={{ maxWidth: "960px", margin: "0 auto", padding: "32px 0" }}
        >
          <section style={{ marginBottom: "40px" }}>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "32px",
                fontWeight: 700,
                fontFamily:
                  "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                color: "var(--color-text-heading)",
                lineHeight: 1.3,
              }}
            >
              Safe Defaults
            </h2>
            <p
              style={{
                margin: "0 0 8px",
                fontSize: "17px",
                color: "var(--color-text-secondary)",
                lineHeight: 1.7,
              }}
            >
              Starting points for common cryptographic decisions, subject to
              protocol support, current advisories, and the system&apos;s threat model.
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                color: "var(--color-text-muted)",
                lineHeight: 1.6,
              }}
            >
              Each recommendation links to an algorithm entry or migration guide.
              Public-key migration includes authentication as well as key exchange.
            </p>
          </section>

          <SecurityAdvisoryNotice compact />

          <section
            aria-label="Safe default recommendations"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              marginBottom: "48px",
            }}
          >
            {SAFE_DEFAULTS.map((item) => (
              <DefaultCard key={item.id} item={item} />
            ))}
          </section>

          <section
            style={{
              background:
                "linear-gradient(135deg, var(--color-bg-panel-gradient-from) 0%, var(--color-bg-panel-gradient-to) 100%)",
              border: "1px solid var(--color-bg-panel-border)",
              borderRadius: "10px",
              padding: "28px 32px",
              marginBottom: "48px",
            }}
          >
            <h2
              style={{
                margin: "0 0 16px",
                fontSize: "22px",
                fontWeight: 700,
                fontFamily:
                  "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                color: "var(--color-text-heading)",
              }}
            >
              Choosing the right algorithm is 20% of security.
            </h2>
            <div
              style={{
                fontSize: "15px",
                color: "var(--color-text-body)",
                lineHeight: 1.8,
              }}
            >
              <p style={{ margin: "0 0 14px" }}>
                The distinction between a <em>primitive</em> and a{" "}
                <em>protocol</em> is where most teams stumble. AES-256-GCM is a
                primitive — it encrypts a block of data with a key and a nonce.
                TLS 1.3 is a protocol — it negotiates keys, authenticates
                peers, handles session resumption, and defends against replay
                and downgrade. Choosing AES-256-GCM does not mean you have a
                secure transport layer any more than choosing good lumber means
                you have a house.
              </p>
              <p style={{ margin: "0 0 14px" }}>
                Key generation, storage, and rotation are at least as critical
                as algorithm selection. A perfectly chosen cipher is worthless
                if the key is generated from a weak PRNG, stored in plaintext
                in a config file, or shared across environments. Keys should be
                generated from a CSPRNG, separated by purpose (never reuse an
                encryption key for authentication), and rotated on an explicit
                schedule rather than when someone remembers.
              </p>
              <p style={{ margin: "0 0 14px" }}>
                Implementation risk is the silent killer. Misuse-resistant APIs
                (like libsodium&apos;s secretbox) exist because even expert
                developers make mistakes with low-level primitives. A nonce
                reused in AES-GCM does not produce a helpful error message — it
                silently destroys your authentication guarantees and can leak
                the GHASH key. Choose libraries that make the safe path the
                default path, not libraries that give you maximum rope.
              </p>
              <p style={{ margin: "0 0 14px" }}>
                Deployment and key management infrastructure determine whether
                your cryptographic choices survive contact with reality. HSMs,
                secret managers, certificate authorities, rotation automation,
                and incident-response plans for key compromise are all part of
                the system. The algorithm is one parameter in a much larger
                security function.
              </p>
              <p style={{ margin: 0 }}>
                Correct crypto ≠ secure system. A system can use every
                recommended algorithm on this page and still be vulnerable to
                timing leaks, memory-safety bugs, insecure deserialization,
                broken access control, or a misconfigured reverse proxy that
                terminates TLS at the wrong boundary. Cryptography solves
                specific, well-defined problems. It does not solve the general
                problem of building secure software.
              </p>
            </div>
          </section>

          <footer
            style={{
              textAlign: "center",
              padding: "24px 0",
              borderTop: "1px solid var(--color-border-subtle)",
              fontSize: "14px",
              color: "var(--color-text-muted)",
            }}
          >
            <p style={{ margin: "0 0 8px" }}>
              <Link
                href="/"
                style={{
                  color: "var(--color-text-link)",
                  textDecoration: "none",
                }}
              >
                ← Back to algorithm browser
              </Link>
            </p>
            <p style={{ margin: 0, fontStyle: "italic" }}>
              <em>
                So whether you eat or drink or whatever you do, do it all for
                the glory of God.
              </em>{" "}
              — 1 Corinthians 10:31
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
