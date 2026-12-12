"use client";

import SecurityAdvisoryNotice from "@/components/SecurityAdvisoryNotice";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Architecture = {
  icon: string;
  title: string;
  flow: string;
  stack: { label: string; value: string }[];
  explanation: string[];
  properties: string[];
  algoIds: string[];
};

const ARCHITECTURES: Architecture[] = [
  {
    icon: "💬",
    title: "Secure Messaging System",
    flow: "Authenticate identity and key establishment → Derive session keys → Ratchet message keys → Encrypt and verify each message",
    stack: [
      { label: "Protocol", value: "Maintained implementation of a published messaging profile" },
      { label: "Identity Authentication", value: "Verify the profile's identity scheme, trust mechanism, and PQ migration support" },
      { label: "Key Establishment", value: "Supported PQ/hybrid profile with an explicitly specified combiner" },
      { label: "Key Lifecycle", value: "The protocol's key schedule, fresh-secret ratchet, and key-erasure rules" },
      { label: "Message Encryption", value: "The profile's AEAD, nonce handling, and replay protection" },
    ],
    explanation: [
      "Choose a protocol supported by both peers. Treat the algorithm links below as background references, not a recipe for a new protocol.",
      "Verify how the protocol authenticates identity keys and binds them to key establishment. PQ key agreement does not by itself prevent impersonation.",
      "Use the profile's exact KEM combiner, transcript binding, failure behavior, and downgrade rules. A robust hybrid's component-failure guarantee depends on these assumptions.",
      "Follow its ratchet and key-erasure rules. A one-way KDF chain alone cannot recover security after the chain secret is compromised; recovery requires suitable fresh secret input.",
      "Inventory residual classical identity and ratchet dependencies. Follow the protocol maintainer's migration guidance and test compatibility before changing them.",
    ],
    properties: [
      "Confidentiality — depends on the profile's key establishment, AEAD, and endpoint security",
      "Forward secrecy — depends on ephemeral secrets and their erasure",
      "Recovery after compromise — depends on an authenticated ratchet that introduces uncompromised fresh secrets",
      "PQ protection — assess initial key establishment, later ratchet steps, and authentication separately",
      "Authentication — requires a trusted identity binding and the profile's verification rules",
    ],
    algoIds: ["mldsa65", "mlkem768", "hkdf", "xchacha20poly", "sha256"],
  },
  {
    icon: "🌐",
    title: "Web API / TLS 1.3 Transport",
    flow: "Client → ClientHello → Server Certificate → Hybrid Key Exchange → Derive Session Keys → Encrypted Application Data ↔ Server",
    stack: [
      { label: "Key Exchange", value: "A PQ/hybrid group supported by the maintained TLS stack and both peers" },
      { label: "Server Auth", value: "Supported certificate chain and handshake signature; review CA and leaf keys separately" },
      { label: "Record Encryption", value: "AES-256-GCM (with AES-NI) or ChaCha20-Poly1305 (fallback)" },
      { label: "Key Derivation", value: "HKDF-SHA-256 (TLS 1.3 key schedule)" },
      { label: "Randomness", value: "Use the TLS library's supported operating-system entropy integration" },
    ],
    explanation: [
      "The client and server negotiate a supported TLS key-exchange group. Verify the negotiated group and any fallback behavior rather than inferring PQ protection from TLS 1.3 alone.",
      "Certificate-chain validation and the server's CertificateVerify signature authenticate the handshake independently of the KEM. A PQ/hybrid key exchange does not upgrade those signatures.",
      "The TLS implementation follows the selected profile's combiner and key schedule. Do not replace these with a generic shared-secret recipe.",
      "All subsequent application data is encrypted with AES-256-GCM (if AES-NI available) or ChaCha20-Poly1305, using per-record sequence numbers as nonces.",
      "Forward-secrecy claims depend on the actual handshake, session-resumption mode, key erasure, and surviving key-establishment assumptions.",
      "Chrome announced March 15, 2027 distrust for ECDSA P-256 CA keys in chains to the Chrome Root Store. Its current enforcement excludes leaf keys and locally trusted private PKI; this is neither a blanket ECDH ban nor a security endorsement of those exclusions. Arrange a supported replacement CA chain with the provider.",
    ],
    properties: [
      "Confidentiality — all application data encrypted with AEAD",
      "Server authentication — valid certificate chain, hostname checks, and handshake signature",
      "Forward secrecy — evaluate the negotiated handshake and erasure policy",
      "Replay protection — sequence numbers prevent message replay",
      "PQ confidentiality — the negotiated hybrid can protect recorded traffic under its assumptions; authentication remains a separate migration task",
    ],
    algoIds: ["mlkem768", "aes256gcm", "chacha20poly", "hkdf", "ctr_drbg"],
  },
  {
    icon: "📁",
    title: "File Encryption System",
    flow: "Passphrase → Argon2id → Master Key → HKDF → Per-File Key → AES-256-GCM Encrypt → Store (Ciphertext + Nonce + Salt + Tag)",
    stack: [
      { label: "Key Derivation (passphrase)", value: "Argon2id (memory-hard, ≥19 MiB, ≥2 iterations)" },
      { label: "Key Derivation (per-file)", value: "HKDF-SHA-256 (derive unique file key from master key + file ID)" },
      { label: "File Encryption", value: "AES-256-GCM or XChaCha20-Poly1305" },
      { label: "Nonce/IV Generation", value: "CSPRNG (random nonce per file — XChaCha20 preferred for random nonces)" },
      { label: "Integrity", value: "AEAD tag (GCM/Poly1305 — built into encryption)" },
    ],
    explanation: [
      "User provides a passphrase. Argon2id derives a master key using a random salt, high memory cost, and multiple iterations — this makes brute-force infeasible even with GPUs.",
      "Each file gets a unique encryption key via HKDF: master_key + file_identifier → file_key. This limits blast radius — compromising one file key doesn't expose others.",
      "The file is encrypted with AES-256-GCM (hardware-accelerated) or XChaCha20-Poly1305 (safe random nonces). The AEAD tag authenticates the ciphertext.",
      "Salt, nonce, and authentication tag are stored alongside the ciphertext (they are not secret). Only the passphrase-derived master key is secret.",
      "To decrypt: re-derive master key from passphrase + salt → derive file key → verify AEAD tag → decrypt. Tampered files fail tag verification.",
    ],
    properties: [
      "Confidentiality — AES-256 / ChaCha20 provides 256-bit symmetric encryption",
      "Integrity — AEAD tag detects any modification to ciphertext or associated data",
      "Brute-force resistance — Argon2id makes passphrase guessing prohibitively expensive",
      "Key isolation — per-file keys limit damage from individual key compromise",
      "Portability — standard formats (salt + nonce + ciphertext + tag) are self-contained",
    ],
    algoIds: ["argon2id", "hkdf", "aes256gcm", "xchacha20poly", "hmac_drbg"],
  },
  {
    icon: "🔑",
    title: "Password Authentication System",
    flow: "Registration: Password → Argon2id(salt) → Hash → Store(hash, salt, params)  ·  Login: Password → Argon2id(stored salt) → Compare Hash",
    stack: [
      { label: "Password Hashing", value: "Argon2id (time=2, memory=19456 KiB, parallelism=1)" },
      { label: "Salt Generation", value: "CSPRNG — 16 bytes random per user, stored with hash" },
      { label: "Transport Security", value: "TLS 1.3 (password never sent in plaintext)" },
      { label: "Session Token", value: "HMAC-SHA-256 or CSPRNG-generated opaque token" },
      { label: "Rate Limiting", value: "Application-level throttle (not crypto, but essential)" },
    ],
    explanation: [
      "On registration, generate a 16-byte random salt using a CSPRNG. Hash the password with Argon2id using the salt and configured cost parameters. Store only the hash, salt, and parameters — never the password.",
      "On login, retrieve the stored salt and parameters for the user. Re-hash the submitted password with identical Argon2id parameters and compare the result in constant time.",
      "Argon2id's memory-hardness means an attacker who steals the database must spend ≥19 MiB of RAM per guess — making GPU/ASIC parallel cracking infeasible at scale.",
      "The password is transmitted over TLS 1.3. After successful authentication, issue an HMAC-signed session token or a CSPRNG-generated opaque token. The password is never stored or logged.",
      "Constant-time comparison of hash values prevents timing side-channels that could reveal partial hash matches.",
    ],
    properties: [
      "Brute-force resistance — Argon2id memory-hardness defeats GPU/ASIC attacks",
      "Rainbow table resistance — unique per-user salt prevents precomputation",
      "Credential isolation — database breach exposes only hashes, not passwords",
      "Transport confidentiality — TLS 1.3 protects password in transit",
      "Timing-safe — constant-time comparison prevents side-channel leakage",
    ],
    algoIds: ["argon2id", "hmac_sha256", "chacha20_drbg", "aes256gcm"],
  },
  {
    icon: "✍️",
    title: "Document Signing & Verification",
    flow: "Apply the document-signature profile → Sign and bind identity → Distribute signed object → Verify signature, certificate chain, and archival evidence",
    stack: [
      { label: "Message Encoding", value: "Use the signature profile's message or prehash encoding and context" },
      { label: "Signature", value: "Application-supported ML-DSA or SLH-DSA profile; documented classical exception if required for compatibility" },
      { label: "Certificate", value: "X.509 with CA chain (identity binding)" },
      { label: "Timestamping", value: "RFC 3161 TSA (prove signature existed at time T)" },
      { label: "Archival", value: "Supported evidence-renewal, timestamp, and trust-chain migration plan" },
    ],
    explanation: [
      "Choose a signature format supported by all verifiers. Follow its message encoding, hashing, context, and prehash rules; adding an arbitrary prehash can change the scheme.",
      "Prefer a vetted PQ signature profile for new deployments. Review retained Ed25519/ECDSA dependencies under the December advisory and assign a migration owner and date.",
      "Verify the signed content, identity binding, certificate path, and validity policy. A PQ document signature does not upgrade a classical certificate chain.",
      "Trusted timestamps can provide evidence that a signed object existed at a stated time, subject to the timestamp authority's trust chain, validation policy, and continuing cryptographic strength.",
      "Plan archival evidence renewal and trust-anchor migration. Hash-based signatures diversify assumptions, but they do not by themselves guarantee decades of valid identity or timestamp evidence.",
    ],
    properties: [
      "Authenticity — requires a trusted identity binding and valid verification policy",
      "Integrity — any modification to the document invalidates the signature",
      "Accountability — signature and timestamp evidence must be interpreted with key custody and policy",
      "PQ signatures — assess the document, certificate, and timestamp signatures independently",
      "Archival assurance — maintain verifiable evidence as algorithms and trust anchors change",
    ],
    algoIds: ["sha256", "sha3_256", "mldsa65", "slh_dsa", "xmss"],
  },
];

function algoLink(id: string): string {
  return `${BASE_PATH}/?algo=${id}`;
}

export default function ReferenceArchitectures() {
  return (
    <div>
      <p style={{ margin: "0 0 16px", color: "var(--color-text-muted)", fontSize: "14px", lineHeight: 1.7 }}>
        These patterns identify decisions to review. Deploy a maintained implementation of a published protocol; the listed primitives do not define a complete protocol.
      </p>
      <SecurityAdvisoryNotice compact />
      {ARCHITECTURES.map((arch, i) => (
        <div key={i} style={{ borderTop: i === 0 ? "none" : "1px solid var(--color-border)", padding: "20px 0" }}>
          <h3 style={{
            fontSize: "17px", fontWeight: 700, color: "var(--color-text-heading)", margin: "0 0 10px",
            fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
            display: "flex", alignItems: "center", gap: "8px",
          }}>
            <span aria-hidden="true">{arch.icon}</span>
            {arch.title}
          </h3>

          {/* Flow diagram */}
          <div style={{
            background: "var(--color-bg-code)", border: "1px solid var(--color-border)", borderRadius: "8px",
            padding: "12px 16px", marginBottom: "14px", overflowX: "auto",
          }}>
            <div style={{
              fontSize: "12px", fontWeight: 700, color: "var(--color-text-dim)", textTransform: "uppercase",
              letterSpacing: "0.5px", marginBottom: "6px",
            }}>Data Flow</div>
            <div style={{
              fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
              fontSize: "13px", color: "var(--color-text-link)", lineHeight: 1.6, whiteSpace: "pre-wrap",
            }}>
              {arch.flow}
            </div>
          </div>

          {/* Stack */}
          <div style={{ marginBottom: "14px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-badge-green-text)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "6px" }}>
              Cryptographic Stack
            </div>
            <div style={{ display: "grid", gap: "6px" }}>
              {arch.stack.map((s, j) => (
                <div key={j} style={{
                  display: "flex", gap: "8px", fontSize: "13px", lineHeight: 1.5,
                  flexWrap: "wrap",
                }}>
                  <span style={{
                    color: "var(--color-text-dim)", fontWeight: 700, minWidth: "140px", flexShrink: 0,
                    fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                    fontSize: "12px",
                  }}>{s.label}</span>
                  <span style={{ color: "var(--color-text-secondary)" }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div style={{ marginBottom: "14px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-accent-blue-label)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "6px" }}>
              How It Works
            </div>
            <ol style={{ margin: 0, paddingLeft: "20px", color: "var(--color-text-muted)", fontSize: "13px", lineHeight: 1.7 }}>
              {arch.explanation.map((step, j) => <li key={j} style={{ marginBottom: "4px" }}>{step}</li>)}
            </ol>
          </div>

          {/* Security Properties */}
          <div style={{ marginBottom: "10px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-badge-yellow-text)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "6px" }}>
              Security Properties
            </div>
            <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--color-text-muted)", fontSize: "13px", lineHeight: 1.7, listStyleType: "'✓ '" }}>
              {arch.properties.map((prop, j) => <li key={j}>{prop}</li>)}
            </ul>
          </div>

          {/* Algorithm links */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "10px" }}>
            {arch.algoIds.map((id) => (
              <a
                key={id}
                href={algoLink(id)}
                style={{
                  fontSize: "11px", fontWeight: 700,
                  fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                  color: "var(--color-text-accent-bright)", background: "var(--color-bg-advisor)", border: "1px solid var(--color-border-accent)",
                  borderRadius: "4px", padding: "3px 8px", textDecoration: "none",
                }}
              >
                {id}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
