"use client";

import SecurityAdvisoryNotice from "@/components/SecurityAdvisoryNotice";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Scenario = {
  icon: string;
  title: string;
  goal: string;
  stack: string[];
  why: string[];
  realWorld: string[];
  avoid: string[];
  whenChanges: string;
  /** Algorithm IDs for linking */
  algoIds: string[];
};

const SCENARIOS: Scenario[] = [
  {
    icon: "💬",
    title: "Secure Messaging App",
    goal: "End-to-end encrypted messaging where only sender and recipient can read messages. Forward secrecy so past messages stay safe even if keys are compromised later.",
    stack: [
      "Protocol → A maintained implementation of a published messaging profile",
      "Key establishment → The protocol's supported PQ/hybrid mechanism",
      "Authentication → Verify identity binding and residual classical dependencies separately",
      "Ratchet → The profile's fresh-secret updates, key erasure, and compromise-recovery rules",
      "Encryption → The profile's AEAD, nonce, transcript, and replay rules",
    ],
    why: [
      "A published protocol specifies how its primitives compose and what its security guarantees assume. Do not assemble a messaging protocol from this list.",
      "A robust hybrid can retain key-establishment protection when one component fails, under its specified combiner and protocol assumptions. Authentication remains a separate property.",
      "Forward secrecy requires the protocol's ephemeral secrets and erasure rules. Recovery after compromise requires suitable fresh secret input; HKDF alone is insufficient.",
      "Review initial key establishment, ongoing ratchet steps, and identity authentication separately when planning PQ migration.",
    ],
    realWorld: [
      "Signal's published PQXDH specification illustrates hybrid initial key agreement; inspect its authentication assumptions and the deployed ratchet separately.",
      "Messaging deployments can use different protocol versions and profiles. Verify the actual client release, peer support, and negotiated behavior.",
    ],
    avoid: [
      "Don't use RSA for key exchange — too slow, not forward-secret, broken by quantum.",
      "Don't use AES-GCM with random nonces in high-volume messaging — 96-bit nonce birthday limit means collision risk after ~2³² messages per key.",
      "Don't skip the key ratchet — without forward secrecy, one key compromise exposes the entire conversation history.",
    ],
    whenChanges: "Follow the protocol maintainer's supported migration profile and new cryptanalysis. Do not remove a hybrid component solely because ML-KEM is available; interoperability and the profile's security argument must be reviewed together.",
    algoIds: ["xchacha20poly", "mlkem768", "mldsa65", "hkdf", "sha256"],
  },
  {
    icon: "🔑",
    title: "Password Storage / Authentication",
    goal: "Store user passwords so that even if the database is stolen, attackers cannot recover plaintext passwords. Resist GPU, ASIC, and brute-force attacks.",
    stack: [
      "Password hashing → Argon2id (primary choice)",
      "Fallback → bcrypt (if Argon2 unavailable)",
      "CSPRNG → ChaCha20-DRBG or HMAC-DRBG (salt generation)",
    ],
    why: [
      "Argon2id is memory-hard AND GPU/ASIC-resistant — it forces attackers to use large amounts of RAM per guess, making parallel cracking prohibitively expensive.",
      "Argon2id combines Argon2i (side-channel resistant) and Argon2d (data-dependent hardness) — best of both.",
      "Memory hardness is the critical property: bcrypt and PBKDF2 can be parallelized on GPUs. Argon2id cannot without matching memory per core.",
      "OWASP recommends Argon2id with ≥19 MiB memory, ≥2 iterations, 1 degree of parallelism as the minimum configuration.",
    ],
    realWorld: [
      "1Password (Argon2id for master password derivation)",
      "Bitwarden (Argon2id, migrated from PBKDF2)",
      "PHP password_hash() default (bcrypt, Argon2id option)",
      "Linux /etc/shadow (supports Argon2id via libcrypt2)",
    ],
    avoid: [
      "Never use MD5, SHA-1, or SHA-256 alone for passwords — they are fast hashes, not password hashes. An attacker with a GPU can try billions per second.",
      "Don't use PBKDF2 for new systems — it lacks memory hardness and can be massively parallelized on GPUs and ASICs.",
      "Don't use a fixed salt or no salt — every password must have a unique random salt to prevent rainbow table attacks.",
    ],
    whenChanges: "No foreseeable change. Argon2id won the Password Hashing Competition and remains the best choice. Tune memory/iteration parameters upward as hardware improves.",
    algoIds: ["argon2id", "bcrypt", "chacha20_drbg", "hmac_drbg"],
  },
  {
    icon: "📁",
    title: "Encrypting Files at Rest",
    goal: "Protect files stored on disk, in cloud storage, or in backups. Ensure confidentiality and integrity so tampered files are detected.",
    stack: [
      "Encryption → AES-256-GCM (with AES-NI) or XChaCha20-Poly1305 (without hardware acceleration)",
      "Key derivation → HKDF (from a master key) or Argon2id (from a passphrase)",
      "CSPRNG → HMAC-DRBG or CTR-DRBG (IV/nonce generation)",
    ],
    why: [
      "AES-256-GCM provides authenticated encryption with hardware acceleration (AES-NI) — encrypts at ~1 cycle/byte on modern CPUs.",
      "XChaCha20-Poly1305's 192-bit nonce is ideal for at-rest encryption where nonces are generated randomly rather than counted — no birthday collision risk.",
      "Authenticated encryption (GCM/Poly1305) detects tampering automatically. Never encrypt without authentication.",
      "HKDF derives per-file keys from a single master key, limiting blast radius if one file key is exposed.",
    ],
    realWorld: [
      "BitLocker (AES-256 in XTS mode for full-disk encryption)",
      "FileVault (AES-256-XTS)",
      "Recipient-encrypted file formats may depend on classical public keys even when their payload cipher is strong. Check the actual recipient profile and its migration support.",
      "Rclone crypt (XChaCha20-Poly1305 for cloud file encryption)",
    ],
    avoid: [
      "Never use ECB mode — it leaks patterns in plaintext. The ECB penguin is a famous demonstration.",
      "Don't use AES-CBC without a separate MAC — CBC alone provides no integrity protection and is vulnerable to padding oracle attacks.",
      "Don't reuse nonces/IVs with AES-GCM — a single nonce reuse is a catastrophic failure that leaks the authentication key.",
    ],
    whenChanges: "Inventory public-key wrapping and recovery dependencies now. Prefer an application-supported PQ/hybrid recipient format where available; do not invent a file-key wrapping combiner. Document any temporary classical compatibility exception.",
    algoIds: ["aes256gcm", "xchacha20poly", "hkdf", "argon2_kdf", "hmac_drbg", "ctr_drbg"],
  },
  {
    icon: "🌐",
    title: "Encrypting Data in Transit (API / Web)",
    goal: "Protect data moving between clients and servers over networks. Provide confidentiality, integrity, authentication, and forward secrecy.",
    stack: [
      "Protocol → TLS 1.3 (mandatory — do not use TLS 1.2 for new systems)",
      "Cipher suite → AES-256-GCM or ChaCha20-Poly1305",
      "Key exchange → A PQ/hybrid group supported by the maintained TLS stack and peers",
      "Authentication → Supported CA chain and handshake signatures, reviewed separately from the KEM",
      "MAC → Provided by AEAD cipher (GCM/Poly1305)",
    ],
    why: [
      "TLS 1.3 removes legacy record modes and static RSA key exchange. Forward secrecy still depends on the negotiated handshake, resumption mode, and key lifecycle.",
      "AES-256-GCM is the performance leader with AES-NI; ChaCha20-Poly1305 is the fallback for devices without hardware AES acceleration.",
      "A supported robust hybrid can protect recorded session traffic under its key-establishment assumptions; it does not upgrade classical certificate or handshake signatures.",
      "Chrome's announced March 15, 2027 P-256 change concerns CA keys in chains to the Chrome Root Store. Current enforcement excludes leaf keys and locally trusted private PKI; those exclusions do not establish cryptographic safety.",
    ],
    realWorld: [
      "Browser and server TLS deployments: verify the actual supported group, certificate path, and fallback configuration.",
      "gRPC, GraphQL over HTTPS — all inherit TLS transport security",
    ],
    avoid: [
      "Don't use TLS 1.0/1.1 — deprecated by IETF (RFC 8996). Don't allow TLS 1.2 fallback to CBC cipher suites.",
      "Don't use RSA key exchange (static RSA) — it provides no forward secrecy. TLS 1.3 removed it for this reason.",
      "Don't disable certificate validation or pin certificates without a robust rotation strategy.",
    ],
    whenChanges: "Prioritize supported PQ/hybrid key exchange now and arrange a compatible CA-chain transition with the provider. PQ authentication requires a supported signature/certificate profile and verifier support; ML-KEM is a KEM, not a certificate signature scheme.",
    algoIds: ["aes256gcm", "chacha20poly", "mlkem768", "mldsa65"],
  },
  {
    icon: "🛡️",
    title: "Long-Term Sensitive Data (Post-Quantum)",
    goal: "Protect data that must remain confidential for 20–50+ years — classified information, medical records, financial archives, legal documents — against future quantum computers.",
    stack: [
      "KEM → A supported ML-KEM profile; category 5 parameters when explicitly required",
      "Encryption → AES-256-GCM with the protocol's nonce and usage limits",
      "Signatures → SLH-DSA / SPHINCS+ (hash-based, zero reliance on lattice assumptions)",
      "Hash → SHA-3-256 or SHA-512 (quantum-resistant hash functions)",
      "Key derivation → HKDF with SHA-3",
    ],
    why: [
      "ML-KEM-1024 is NIST security category 5. Select it when the threat model or applicable policy requires that category; category labels are not exact attack-cost estimates.",
      "AES-256 has a large key-search margin under conventional analysis. Idealized Grover query counts are not a complete resource estimate or a guarantee about the entire system.",
      "SLH-DSA (SPHINCS+) is hash-based, requiring ONLY hash function security — no lattice, no number theory. It survives even if lattice problems are broken.",
      "\"Harvest now, decrypt later\" is a real threat: nation-state adversaries are believed to be storing encrypted traffic today to decrypt with future quantum computers.",
    ],
    realWorld: [
      "NSA's December 2026 NSS guidance prioritizes CNSA 2.0 transition, cryptographic inventories, firmware signatures, and hardware roots of trust.",
      "Browser TLS deployments can use supported ML-KEM hybrid key agreement; certificate authentication remains a separate migration task.",
      "NIST's December 2026 statement urges migration to its standardized PQ algorithms. Evaluate the applicable policy rather than treating a distant transition date as a safety guarantee.",
    ],
    avoid: [
      "Don't rely solely on classical key establishment or recipient-key wrapping for long-lived confidentiality. Assess signature and trust-chain lifetimes separately.",
      "Don't wait to start migration — the transition to PQ crypto takes years of testing, deployment, and interoperability work.",
      "Don't assume only KEM needs PQ upgrade — signatures for long-lived certificates and code signing must also be PQ-safe.",
    ],
    whenChanges: "Continue migration using current primary guidance. The companies state that the disclosed weaknesses do not affect NIST's PQ standards. Diversify assumptions only through supported, reviewed profiles; do not automatically switch to experimental algorithms because of an unrelated headline.",
    algoIds: ["mlkem1024", "aes256gcm", "slh_dsa", "sha3_256", "hkdf", "classic_mceliece", "hqc"],
  },
  {
    icon: "✍️",
    title: "Digital Signatures (Documents / APIs)",
    goal: "Digitally sign documents, API requests, software packages, or JWTs so that recipients can verify the signer's identity and detect any tampering.",
    stack: [
      "Signatures → ML-DSA-65 (post-quantum, NIST FIPS 204)",
      "Classical compatibility → A documented, time-limited exception with an explicit migration plan",
      "Message encoding → Follow the signature format's context, hashing, and prehash rules",
      "Timestamping → RFC 3161 TSA (prove when a signature was created)",
    ],
    why: [
      "ML-DSA-65 is NIST FIPS 204 standardized, PQ-safe, and offers a good balance between signature size (~3.3 KB) and security level.",
      "The December advisory changes the deployment decision for retained Ed25519/ECDSA; implementation maturity and historical classical estimates are not an unconditional new-system endorsement.",
      "Hybrid signatures require a published format, binding, and verification policy. An either-component assurance claim depends on enforcing all required checks; accepting either signature is a different policy.",
      "Benchmark the actual implementation and include key, signature, certificate, and verifier constraints in the profile choice.",
    ],
    realWorld: [
      "Git commit/tag signing (GPG/SSH signatures using Ed25519)",
      "AWS API Signature v4 (HMAC-SHA-256 for API request signing)",
      "Sigstore/cosign (code signing for containers and software supply chains)",
      "PDF document signing: the viewer, signing format, timestamp service, and CA chain must all support the selected profile.",
    ],
    avoid: [
      "Don't use RSA-1024 or DSA — deprecated key sizes with known weaknesses.",
      "Don't use ECDSA without careful nonce management — nonce reuse or bias leaks the private key. Use deterministic ECDSA (RFC 6979) or Ed25519.",
      "Don't add an arbitrary prehash or mix message-signing and prehash variants; follow the signature profile exactly.",
    ],
    whenChanges: "Adopt supported PQ signature profiles for new systems now. Review temporary classical exceptions against current advisories and verifier support; update the complete document, certificate, and timestamp chain as the ecosystem permits.",
    algoIds: ["mldsa65", "mldsa44", "slh_dsa", "sha256", "sha3_256"],
  },
  {
    icon: "🤝",
    title: "Key Exchange Between Two Systems",
    goal: "Establish a shared secret between two parties over an untrusted network, with forward secrecy, so that a compromised long-term key doesn't expose past sessions.",
    stack: [
      "Protocol → A supported, reviewed key-establishment profile using ML-KEM, with its specified hybrid where applicable",
      "Key schedule → The profile's combiner, transcript binding, and derived-key separation",
      "Authentication → The protocol's identity verification mechanism, with a separate migration assessment",
    ],
    why: [
      "A robust hybrid's protection when one component fails depends on its combiner and complete protocol assumptions, not just the presence of two algorithms.",
      "Benchmark the selected profile on the actual endpoints, including bandwidth, CPU, memory, and failure handling.",
      "Use the protocol's exact key schedule and authenticated transcript. Do not invent a generic concatenation or HKDF recipe.",
      "Forward secrecy depends on ephemeral key handling, erasure, and surviving key-establishment assumptions. The KEM alone does not authenticate either party.",
    ],
    realWorld: [
      "TLS 1.3 hybrid key exchange (X25519 + ML-KEM-768 — deployed in Chrome, Firefox, Cloudflare)",
      "Signal PQXDH: inspect the published profile's KEM variant and authentication assumptions rather than substituting primitives.",
      "VPN and SSH deployments: inventory the negotiated key-exchange group and independent peer-authentication algorithms.",
    ],
    avoid: [
      "Don't use static RSA key exchange — no forward secrecy, broken by Shor's.",
      "Don't use raw Diffie-Hellman in small groups (1024-bit) — deprecated by NIST, only 80-bit classical security.",
      "Don't alter the specified combiner or key schedule; DH and KEM outputs have different definitions and security arguments.",
    ],
    whenChanges: "Follow the supported protocol migration path as research and ecosystem support evolve. Removing a classical hybrid component requires a reviewed profile transition, not just ML-KEM availability or certification.",
    algoIds: ["mlkem768", "hkdf", "mldsa65"],
  },
  {
    icon: "📱",
    title: "Low-Power / Mobile Devices",
    goal: "Provide strong encryption on devices with limited battery, CPU, and memory — phones, IoT sensors, wearables, embedded systems.",
    stack: [
      "Encryption → ChaCha20-Poly1305 (constant-time, no AES-NI needed)",
      "KEM → ML-KEM-768 (small ciphertexts, fast on ARM)",
      "Signatures → ML-DSA-44 (smallest PQ signature parameter set)",
      "Hash → BLAKE3 or SHA-256 (fast on ARM)",
      "MAC → Poly1305 or SipHash (fast, constant-time)",
    ],
    why: [
      "ChaCha20-Poly1305 often outperforms AES on devices without hardware AES acceleration. Its ARX design avoids key-dependent lookup tables and makes constant-time software practical, but the complete implementation still requires side-channel review.",
      "ML-KEM-768 ciphertexts are only ~1088 bytes — much smaller than Classic McEliece, practical for bandwidth-constrained IoT.",
      "BLAKE3 is extremely fast in software on ARM processors — 2–4× faster than SHA-256 without hardware acceleration.",
      "All recommended primitives here are constant-time, avoiding timing side-channels that are especially dangerous on shared-hardware IoT platforms.",
    ],
    realWorld: [
      "WireGuard on iOS/Android (ChaCha20-Poly1305 + Curve25519)",
      "Signal on mobile (ChaCha20-Poly1305 for message encryption)",
      "ARM TrustZone / Apple Secure Enclave (hardware crypto acceleration)",
      "Matter smart home protocol (uses NIST P-256 + AES-CCM for IoT device auth)",
    ],
    avoid: [
      "Don't use software AES without AES-NI — it's slower AND leaks timing information through cache access patterns.",
      "Don't use Classic McEliece on constrained devices — public keys are 200+ KB, impractical for IoT.",
      "Don't use RSA on embedded systems — key generation is slow and keys are large.",
    ],
    whenChanges: "If the target device has AES-NI or ARM AES extensions (most modern phones do), AES-256-GCM is equally good. Check your target hardware.",
    algoIds: ["chacha20poly", "mlkem768", "mldsa44", "blake3", "poly1305", "siphash"],
  },
  {
    icon: "⚡",
    title: "High-Performance Systems (Throughput Critical)",
    goal: "Maximize encryption throughput for high-bandwidth applications — CDNs, database encryption, video streaming, financial trading systems.",
    stack: [
      "Encryption → AES-256-GCM with AES-NI (~1 cycle/byte, ~10+ GB/s on modern CPUs)",
      "CSPRNG → CTR-DRBG (AES-256) (fastest NIST-approved DRBG with AES-NI, ~1–2 GB/s)",
      "Hash → SHA-256 with SHA-NI or BLAKE3 (parallelizable, ~GB/s throughput)",
      "MAC → CMAC-AES-256 (hardware accelerated) or KMAC256",
    ],
    why: [
      "AES-256-GCM with AES-NI achieves ~1 cycle/byte — encrypting 10+ GB/s on a single core. No software cipher comes close.",
      "CTR-DRBG with AES-NI provides the fastest NIST-approved random number generation — critical for TLS session key generation at scale.",
      "SHA-256 with Intel SHA Extensions (SHA-NI) achieves hardware-accelerated hashing. BLAKE3 achieves comparable throughput through parallelism.",
      "Hardware acceleration is the critical difference — all recommendations assume AES-NI and SHA-NI are available on the target platform.",
    ],
    realWorld: [
      "Cloudflare (AES-256-GCM for TLS termination on millions of connections simultaneously)",
      "Netflix (AES for DRM and content encryption in transit)",
      "Database TDE (Transparent Data Encryption — AES-256 in SQL Server, PostgreSQL, Oracle)",
      "NVMe self-encrypting drives (AES-256-XTS at hardware line speed)",
    ],
    avoid: [
      "Don't use ChaCha20 when AES-NI is available — it's 2–4× slower than hardware AES.",
      "Don't use RSA for per-request operations — it's orders of magnitude slower than symmetric crypto.",
      "Don't encrypt without authentication (use AEAD modes only) — the performance cost of authentication is negligible compared to debugging integrity failures.",
    ],
    whenChanges: "If PQ key exchange overhead becomes a bottleneck, evaluate ML-KEM-512 (NIST Level 1) for reduced latency at slightly lower security margin.",
    algoIds: ["aes256gcm", "ctr_drbg", "sha256", "blake3", "cmac_aes", "kmac256"],
  },
  {
    icon: "🎭",
    title: "Zero-Knowledge / Privacy-Preserving Systems",
    goal: "Prove something is true without revealing the underlying data — e.g., prove you're over 18 without revealing your birthday, or prove a transaction is valid without revealing the amount.",
    stack: [
      "General-purpose ZKP → Groth16 (if trusted setup is acceptable, smallest proofs)",
      "Transparent ZKP → PLONK (universal trusted setup, reusable across circuits)",
      "No trusted setup → zk-STARKs (transparent, post-quantum safe, larger proofs)",
      "Range proofs → Bulletproofs (no trusted setup, logarithmic proof size)",
      "Supporting hash → SHA-256 or Poseidon (ZK-friendly)",
    ],
    why: [
      "Groth16 produces the smallest proofs (~128 bytes) with the fastest verification (~milliseconds) — ideal for on-chain verification where gas costs depend on proof size.",
      "PLONK's universal setup means one ceremony works for all circuits — deploy new programs without new trusted setups.",
      "zk-STARKs are transparent (no trusted setup) and post-quantum safe, but produce larger proofs (~50–200 KB). Preferred for systems requiring long-term security.",
      "Bulletproofs are ideal for range proofs (e.g., \"this value is between 0 and 2⁶⁴\") without any trusted setup — used in confidential transactions.",
    ],
    realWorld: [
      "Zcash (Groth16 for shielded transactions — proof of valid transaction without revealing sender, receiver, or amount)",
      "zkSync, Polygon zkEVM, Scroll (PLONK/Groth16 variants for Ethereum L2 rollups)",
      "StarkNet (zk-STARKs for transparent, PQ-safe L2 scaling)",
      "Monero (Bulletproofs for confidential transaction amounts)",
    ],
    avoid: [
      "Don't use Groth16 where the trusted setup cannot be properly executed — a compromised setup allows proof forgery.",
      "Don't use ZKPs where a simpler construction (e.g., hash commitment) suffices — ZK proof systems add substantial complexity.",
      "Don't assume ZKPs automatically provide anonymity — they prove computational statements. Privacy depends on what the circuit is designed to hide.",
    ],
    whenChanges: "As zk-STARK proof sizes decrease and verifiers become cheaper, they may replace Groth16/PLONK as the default due to transparency and PQ safety.",
    algoIds: ["groth16", "plonk", "zk_stark", "bulletproofs", "sha256"],
  },
];

function algoLink(id: string): string {
  return `${BASE_PATH}/?algo=${id}`;
}

export default function UseCaseGuide() {
  return (
    <div>
      <SecurityAdvisoryNotice compact />
      <p style={{ margin: "0 0 16px", color: "var(--color-text-muted)", fontSize: "14px", lineHeight: 1.7 }}>
        Use these scenarios to identify requirements. Select a maintained implementation of a supported protocol; the algorithm lists are not complete protocol specifications.
      </p>
      {SCENARIOS.map((s, i) => (
        <div key={i} style={{ borderTop: i === 0 ? "none" : "1px solid var(--color-border)", padding: "20px 0" }}>
          <h3 style={{
            fontSize: "17px",
            fontWeight: 700,
            color: "var(--color-text-heading)",
            margin: "0 0 10px",
            fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}>
            <span aria-hidden="true">{s.icon}</span>
            Use Case: {s.title}
          </h3>

          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-accent-blue-label)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>Goal</div>
            <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "14px", lineHeight: 1.6 }}>{s.goal}</p>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-badge-green-text)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>Recommended Stack</div>
            <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--color-text-secondary)", fontSize: "14px", lineHeight: 1.8, listStyleType: "'▸ '" }}>
              {s.stack.map((item, j) => <li key={j}>{item}</li>)}
            </ul>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-accent-blue-label)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>Why This Works</div>
            <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--color-text-muted)", fontSize: "13px", lineHeight: 1.7 }}>
              {s.why.map((item, j) => <li key={j}>{item}</li>)}
            </ul>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-text-accent-bright)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>Real-World Examples</div>
            <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--color-text-muted)", fontSize: "13px", lineHeight: 1.7 }}>
              {s.realWorld.map((item, j) => <li key={j}>{item}</li>)}
            </ul>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-badge-red-text)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>Avoid This</div>
            <ul style={{ margin: 0, paddingLeft: "18px", color: "var(--color-text-muted)", fontSize: "13px", lineHeight: 1.7 }}>
              {s.avoid.map((item, j) => <li key={j}>{item}</li>)}
            </ul>
          </div>

          <div style={{ marginBottom: "8px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-badge-yellow-text)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>When This Changes</div>
            <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "13px", lineHeight: 1.6 }}>{s.whenChanges}</p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "10px" }}>
            {s.algoIds.map((id) => (
              <a
                key={id}
                href={algoLink(id)}
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                  color: "var(--color-text-accent-bright)",
                  background: "var(--color-bg-advisor)",
                  border: "1px solid var(--color-border-accent)",
                  borderRadius: "4px",
                  padding: "3px 8px",
                  textDecoration: "none",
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
