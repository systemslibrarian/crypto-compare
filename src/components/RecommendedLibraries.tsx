"use client";

import SecurityAdvisoryNotice from "@/components/SecurityAdvisoryNotice";

interface LibEntry {
  name: string;
  note: string;
}

interface CategorySection {
  icon: string;
  title: string;
  color: string;
  libs: LibEntry[];
  notes: string[];
}

const CATEGORIES: CategorySection[] = [
  {
    icon: "🔐",
    title: "Symmetric Encryption",
    color: "var(--color-accent-blue-label)",
    libs: [
      { name: "libsodium / NaCl", note: "XChaCha20-Poly1305 offers a large nonce space and high-level APIs. It still requires a unique nonce for each message under a key." },
      { name: "BoringSSL", note: "Google's hardened OpenSSL fork. Powers Chrome, Android, Cloudflare, and AWS-LC. Includes AES-GCM with hardware acceleration." },
      { name: "Go crypto/cipher", note: "Standard library AES-GCM and ChaCha20-Poly1305. Constant-time, well-reviewed, used by the entire Go ecosystem." },
      { name: "ring (Rust)", note: "Minimal, correctness-focused. Backs rustls (the Rust TLS library). AES-GCM and ChaCha20-Poly1305." },
      { name: "Web Crypto API", note: "Built into all modern browsers. Provides AES-GCM and AES-CBC. No external dependency needed for client-side web apps." },
      { name: "OpenSSL 3.x", note: "Widely deployed and supports AES-GCM, AES-CCM, and ChaCha20-Poly1305. FIPS claims apply only when using an applicable validated module and configuration." },
    ],
    notes: [
      "Prefer AEAD modes (AES-GCM, ChaCha20-Poly1305, XChaCha20-Poly1305). Never use unauthenticated modes (ECB, CBC alone, CTR alone) without a separate MAC.",
      "ChaCha20-Poly1305 is the safer default when hardware AES-NI is not available (mobile, IoT, embedded).",
      "For large files or streaming, prefer XChaCha20-Poly1305 (extended nonce) or use AES-GCM with a nonce-misuse-resistant construction (AES-GCM-SIV).",
    ],
  },
  {
    icon: "🔑",
    title: "Key Exchange / KEM",
    color: "var(--color-badge-purple-text)",
    libs: [
      { name: "libsodium", note: "Provides classical X25519 key-agreement APIs. Evaluate its role in an existing protocol and the December migration advisory; library support is not a new-system recommendation for standalone X25519." },
      { name: "BoringSSL / AWS-LC", note: "Check the exact release's supported TLS hybrid groups, parameter sets, fallback behavior, and validation evidence. Use the protocol implementation rather than assembling its primitives yourself." },
      { name: "liboqs (Open Quantum Safe)", note: "Provides PQ algorithms for research and integration work. Confirm each algorithm's current status and do not treat experimental availability as production approval." },
      { name: "pqcrypto (Rust)", note: "PQClean-based bindings require version, maintenance, side-channel, and protocol-integration review. A portable implementation is not automatically formally verified or production validated." },
      { name: "Go crypto/ecdh and crypto/mlkem", note: "Check the selected Go release's standard-library APIs and supported TLS profiles. crypto/ecdh provides classical key agreement; crypto/mlkem provides a KEM, not peer authentication." },
    ],
    notes: [
      "For new systems, prioritize supported, reviewed ML-KEM protocol profiles, including their specified hybrid where appropriate. Retained standalone X25519 requires a documented compatibility exception and migration plan.",
      "A hybrid's component-failure guarantee depends on the specified combiner, transcript binding, downgrade resistance, and other protocol assumptions. Review peer authentication separately.",
      "Choose the maintained protocol/library implementation and its validation evidence before selecting individual primitives. Do not improvise a KEM combiner or replace a protocol group without interoperability review.",
    ],
  },
  {
    icon: "✍️",
    title: "Digital Signatures",
    color: "var(--color-badge-green-text)",
    libs: [
      { name: "libsodium", note: "Provides Ed25519 signatures. Its implementation maturity does not remove the scheme's classical assumptions; retained use needs a compatibility and migration review." },
      { name: "BoringSSL", note: "Ed25519, ECDSA (P-256, P-384), RSA. Battle-tested in Chrome and Android's code signing." },
      { name: "ring (Rust)", note: "Ed25519 and ECDSA. Minimal surface area, correctness-focused. Powers rustls." },
      { name: "Go crypto/ed25519", note: "Standard library Ed25519. Constant-time, well-reviewed." },
      { name: "liboqs", note: "Supports PQ signature experimentation and integration. Verify the exact standardized algorithm/version, implementation assurances, and application format before deployment." },
      { name: "Bouncy Castle (Java / C#)", note: "Broad signature algorithm support including Ed25519, EdDSA, ECDSA, RSA-PSS, and post-quantum candidates." },
    ],
    notes: [
      "For new systems, prefer supported ML-DSA or SLH-DSA profiles with vetted implementations and compatible verifiers. Ed25519/ECDSA are compatibility exceptions requiring current risk assessment, not unconditional defaults.",
      "FIPS compliance depends on the applicable algorithm profile and validated module/configuration; FIPS 186-5 does not universally mandate P-256. P-384 or RSA-3072 may be supported interim choices under the relevant policy, but neither is post-quantum secure.",
      "ML-DSA and SLH-DSA provide different PQ signature assumptions and size/performance tradeoffs. Hybrid signatures additionally require a specified binding and verification policy; do not assume that accepting either signature preserves an either-component security claim.",
    ],
  },
  {
    icon: "#️⃣",
    title: "Hashing",
    color: "var(--color-badge-yellow-text)",
    libs: [
      { name: "libsodium", note: "Its generic-hash API uses BLAKE2b. Performance and security strength depend on the platform and selected output length." },
      { name: "OpenSSL / BoringSSL", note: "SHA-256, SHA-384, SHA-512, SHA-3. Hardware-accelerated on modern CPUs (SHA-NI extension)." },
      { name: "Go crypto/sha256, crypto/sha3", note: "Standard library SHA-2 and SHA-3 families. Constant-time, hardware-accelerated where available." },
      { name: "ring (Rust)", note: "SHA-256, SHA-384, SHA-512. Correctness-focused, suitable for TLS and certificate verification." },
      { name: "Web Crypto API", note: "SHA-256, SHA-384, SHA-512 in the browser. No external dependency required." },
    ],
    notes: [
      "SHA-256 is the safe default for general-purpose hashing (integrity checks, commitments, Merkle trees).",
      "BLAKE2b and BLAKE3 can be faster alternatives on some targets. Benchmark the actual implementation and select an output length appropriate to the application.",
      "SHA-3 (Keccak) is a backup standard with a completely different internal design from SHA-2. Use it when algorithm diversity is required.",
      "Never use MD5 or SHA-1 for security purposes. They are broken for collision resistance.",
    ],
  },
  {
    icon: "🔒",
    title: "Password Hashing",
    color: "var(--color-badge-red-text)",
    libs: [
      { name: "libsodium (crypto_pwhash)", note: "Argon2id — the OWASP recommended default. Memory-hard, resistant to GPU and ASIC attacks. libsodium provides safe parameter presets." },
      { name: "argon2 (reference C impl)", note: "The official Argon2 reference implementation from the PHC winners. Bindings available for most languages." },
      { name: "bcrypt (language-native)", note: "Available natively in Go (golang.org/x/crypto/bcrypt), Python (bcrypt), Ruby, PHP. Battle-tested for 25+ years. Good fallback when Argon2 is unavailable." },
      { name: "Go golang.org/x/crypto/argon2", note: "Official Go extended library. Argon2id with configurable memory/time/threads parameters." },
      { name: "Bouncy Castle", note: "Argon2, bcrypt, and scrypt for Java and C# environments." },
    ],
    notes: [
      "OWASP recommends Argon2id when available and currently gives 19 MiB, 2 iterations, and parallelism 1 as its minimum baseline. Tune upward on the deployment hardware while controlling denial-of-service risk.",
      "OWASP limits bcrypt to legacy use when Argon2id and scrypt are unavailable. Most bcrypt implementations have a 72-byte input limit; do not silently truncate or invent a pre-hash scheme.",
      "scrypt is acceptable but harder to tune correctly than Argon2id. Prefer Argon2id for new systems.",
      "For FIPS-constrained deployments, OWASP's current PBKDF2-HMAC-SHA-256 baseline is 600,000 iterations. Benchmark and version the work factor; PBKDF2 is not memory-hard.",
    ],
  },
  {
    icon: "🧪",
    title: "Key Derivation (KDF)",
    color: "var(--color-text-accent-bright)",
    libs: [
      { name: "libsodium (crypto_kdf)", note: "BLAKE2b-based KDF. Simple API for deriving subkeys from a master key. Ideal for key separation and domain separation." },
      { name: "OpenSSL / BoringSSL", note: "HKDF (RFC 5869) using HMAC-SHA-256 or HMAC-SHA-512. The standard KDF for protocol key derivation (TLS 1.3, Signal, Noise)." },
      { name: "Go golang.org/x/crypto/hkdf", note: "Standard HKDF implementation. Used extensively in Go TLS and secure protocol implementations." },
      { name: "ring (Rust)", note: "HKDF with HMAC-SHA-256/512. Used by rustls for TLS key derivation." },
      { name: "Web Crypto API", note: "HKDF and PBKDF2 available natively in browsers for deriving encryption keys from shared secrets." },
    ],
    notes: [
      "HKDF (extract-then-expand) is the standard KDF for protocol design. Use it to derive multiple keys from a shared secret.",
      "For password-based key derivation, use Argon2id or scrypt — not HKDF. HKDF assumes high-entropy input.",
      "Always include context/info strings in HKDF derivation to prevent cross-protocol key reuse.",
    ],
  },
  {
    icon: "🛡️",
    title: "MACs (Message Authentication Codes)",
    color: "var(--color-badge-purple-text)",
    libs: [
      { name: "libsodium", note: "Poly1305 (with ChaCha20 as AEAD) and HMAC-SHA-512-256. Poly1305 is a one-time authenticator — always used within an AEAD construction." },
      { name: "OpenSSL / BoringSSL", note: "HMAC-SHA-256, HMAC-SHA-384, HMAC-SHA-512, KMAC (SHA-3-based). HMAC is the workhorse MAC for most protocols." },
      { name: "Go crypto/hmac", note: "Standard library HMAC with any hash function. Includes constant-time comparison via crypto/subtle." },
      { name: "ring (Rust)", note: "HMAC-SHA-256/384/512. Used in rustls and other Rust crypto infrastructure." },
    ],
    notes: [
      "HMAC-SHA-256 is the safe default for message authentication, API signature verification, and integrity checking.",
      "Poly1305 is designed for single-use with a unique key per message — never use it standalone. It is always paired with ChaCha20 or XSalsa20 in an AEAD.",
      "Always use constant-time comparison when verifying MACs. Never compare MACs with == or memcmp.",
      "KMAC (Keccak-based MAC) is a SHA-3 MAC that does not need the HMAC construction. Use it when SHA-3 is already in your stack.",
    ],
  },
  {
    icon: "🎲",
    title: "CSPRNG (Cryptographically Secure Random)",
    color: "var(--color-badge-orange-text)",
    libs: [
      { name: "OS-provided (recommended)", note: "/dev/urandom (Linux), getentropy() (modern Linux/BSD), BCryptGenRandom (Windows), SecRandomCopyBytes (macOS/iOS). These are the ultimate trust anchors — use them." },
      { name: "libsodium (randombytes_buf)", note: "Wraps the OS CSPRNG with a simple, portable API. Consistent behavior across all platforms." },
      { name: "Web Crypto API (crypto.getRandomValues)", note: "Browser-native CSPRNG. Uses the OS entropy source. Available in all modern browsers and Node.js." },
      { name: "Go crypto/rand", note: "Standard library CSPRNG. Uses /dev/urandom on Unix, CryptGenRandom on Windows. The only correct source of randomness in Go." },
      { name: "Python secrets module", note: "Wraps os.urandom(). The recommended module for generating tokens, passwords, and keys in Python. Never use random.random() for security." },
      { name: "OpenSSL (RAND_bytes)", note: "NIST SP 800-90A compliant DRBG, seeded from the OS. FIPS-validated when running in FIPS mode." },
    ],
    notes: [
      "Always seed from the OS entropy source. Never use Math.random(), random.random(), rand(), or any non-cryptographic PRNG for security-sensitive operations.",
      "For token generation, use the highest-level API available: Python's secrets.token_hex(), Go's crypto/rand.Read(), Node's crypto.randomBytes().",
      "In virtualized or containerized environments, ensure the entropy pool is adequately seeded at boot. Consider virtio-rng or haveged for VMs.",
    ],
  },
];

const S = {
  text: "13px" as const,
  textColor: "var(--color-text-secondary)",
  mutedColor: "var(--color-text-muted)",
  lineHeight: 1.7,
  listPad: "18px",
  code: { background: "var(--color-bg-inset)", padding: "1px 5px", borderRadius: "3px", fontSize: "12px" } as const,
};

export default function RecommendedLibraries() {
  return (
    <div>
      <p style={{ margin: "0 0 16px", color: S.mutedColor, fontSize: S.text, lineHeight: S.lineHeight }}>
        Cryptographic designs should withstand public scrutiny; secrecy of the design is not a substitute for analysis, standardization, or deployment evidence.
        But a perfect algorithm becomes a vulnerability the moment it is implemented incorrectly: a leaked timing signal, a reused nonce, a mishandled buffer.{" "}
        <strong style={{ color: "var(--color-badge-red-text)" }}>Never write your own cryptographic primitives.</strong>{" "}
        Prefer maintained, well-reviewed libraries and verify the exact version, configuration, support policy, and validation evidence required by your threat model.
      </p>

      <SecurityAdvisoryNotice compact />

      {CATEGORIES.map((cat, i) => (
        <div
          key={cat.title}
          style={{
            marginBottom: "20px",
            ...(i > 0 ? { borderTop: "1px solid var(--color-border)", paddingTop: "16px" } : {}),
          }}
        >
          <h3
            style={{
              fontSize: "15px",
              fontWeight: 700,
              color: cat.color,
              margin: "0 0 10px",
              fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span aria-hidden="true">{cat.icon}</span> {cat.title}
          </h3>

          {/* Libraries */}
          <div style={{ marginBottom: "10px" }}>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "var(--color-text)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "6px",
                fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
              }}
            >
              Recommended Libraries
            </div>
            <ul style={{ margin: 0, paddingLeft: S.listPad, color: S.textColor, fontSize: S.text, lineHeight: S.lineHeight }}>
              {cat.libs.map((lib) => (
                <li key={lib.name} style={{ marginBottom: "4px" }}>
                  <strong style={{ color: "var(--color-text)" }}>{lib.name}</strong>
                  {" — "}
                  {lib.note}
                </li>
              ))}
            </ul>
          </div>

          {/* Notes */}
          <div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "var(--color-text-dim)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "6px",
                fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
              }}
            >
              Notes
            </div>
            <ul style={{ margin: 0, paddingLeft: S.listPad, color: S.mutedColor, fontSize: S.text, lineHeight: S.lineHeight }}>
              {cat.notes.map((note, j) => (
                <li key={j} style={{ marginBottom: "3px" }}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}

      <p style={{
        margin: "16px 0 0",
        padding: "12px 14px",
        background: "var(--color-bg-inset)",
        border: "1px solid var(--color-border)",
        borderLeft: "3px solid var(--color-badge-red-text)",
        borderRadius: "6px",
        color: "var(--color-badge-red-text)",
        fontSize: "13px",
        fontWeight: 600,
        lineHeight: 1.6,
      }}>
        If your codebase contains a hand-written implementation of any cryptographic primitive — a custom AES, a homegrown ECDSA, a DIY key exchange — stop and replace it with a library call.
        Custom crypto implementations are the single most common source of real-world cryptographic vulnerabilities.
      </p>
    </div>
  );
}
