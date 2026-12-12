import type { RecommendationLevel } from "@/types/crypto";

export type MigrationPath = {
  id: string;
  from: string;
  to: string;
  priority: "critical" | "high" | "medium";
  recommendation: RecommendationLevel;
  whyMigrate: string;
  riskOfStaying: string;
  safeUpgradePath: string[];
  migrationPitfall: string;
  fromAlgorithmId?: string;
  toAlgorithmId: string;
};

export const MIGRATION_PATHS: MigrationPath[] = [
  {
    id: "md5-to-sha256",
    from: "MD5 anywhere",
    to: "SHA-256",
    priority: "critical",
    recommendation: "avoid",
    fromAlgorithmId: undefined,
    toAlgorithmId: "sha256",
    whyMigrate:
      "MD5 has been collision-broken since 2004 (Xiaoyun Wang et al.). Practical chosen-prefix collisions demonstrated in 2009. Used to forge rogue CA certificates. No remaining security margin.",
    riskOfStaying:
      "An attacker can create two different files with the same MD5 hash. In certificate contexts, this enables CA impersonation. In software distribution, it enables silent binary replacement. Compliance frameworks prohibit MD5 for integrity.",
    safeUpgradePath: [
      "Identify all MD5 usage: file checksums, API signatures, database integrity, certificate fingerprints.",
      "Replace with SHA-256 — drop-in replacement for all integrity use cases.",
      "Update verification logic to accept SHA-256 digests.",
      "Run parallel verification (old MD5 + new SHA-256) during rollout, then remove MD5 path.",
    ],
    migrationPitfall:
      "Some systems use MD5 for non-cryptographic purposes (cache keys, dedup). These are safe but should still be migrated to avoid audit confusion and to prevent accidental use in security-sensitive paths.",
  },
  {
    id: "sha1-to-sha256",
    from: "SHA-1 anywhere",
    to: "SHA-256 or BLAKE3",
    priority: "high",
    recommendation: "avoid",
    fromAlgorithmId: undefined,
    toAlgorithmId: "sha256",
    whyMigrate:
      "SHA-1 collision was demonstrated in 2017 (SHAttered attack, Google/CWI). Chosen-prefix collisions published in 2020 (SHA-1 is a Shambles). All major browsers and CAs have deprecated SHA-1 certificates.",
    riskOfStaying:
      "Collision attacks enable signature forgery in document signing and certificate chains. Git uses SHA-1 for object integrity — practical attacks motivated the SHA-256 migration in Git. Continued use fails NIST and PCI-DSS compliance requirements.",
    safeUpgradePath: [
      "Audit all SHA-1 usage: git commit signing, HMAC constructions, certificate validation, file dedup.",
      "Replace with SHA-256 for interoperability, or BLAKE3 for performance-sensitive paths.",
      "For HMAC-SHA-1: HMAC's security proof still holds even with collision-broken hashes, but migrate to HMAC-SHA-256 anyway for defense in depth and compliance.",
      "Update signature verification to reject SHA-1-signed artifacts.",
    ],
    migrationPitfall:
      "HMAC-SHA-1 is technically not broken by collision attacks (HMAC security proof does not require collision resistance). However, auditors and compliance frameworks still flag it, and there is no performance reason to keep it. Migrate anyway.",
  },
  {
    id: "pbkdf2-to-argon2id",
    from: "PBKDF2 or bcrypt",
    to: "Argon2id",
    priority: "high",
    recommendation: "recommended",
    fromAlgorithmId: "pbkdf2_pw",
    toAlgorithmId: "argon2id",
    whyMigrate:
      "PBKDF2 is not memory-hard — a GPU can run thousands of PBKDF2 instances in parallel with minimal memory. bcrypt is better (Blowfish key schedule is memory-bound) but truncates passwords at 72 bytes and has no parallelism resistance tuning. Argon2id provides memory hardness, GPU/ASIC resistance, and side-channel resistance in one algorithm.",
    riskOfStaying:
      "After a database breach, PBKDF2 hashes can be cracked at rates of ~1M guesses/sec per GPU for typical iteration counts. bcrypt is slower but still lacks the memory-hard defense that makes Argon2id significantly more expensive to attack at scale.",
    safeUpgradePath: [
      "Implement Argon2id with OWASP-recommended parameters: minimum 19 MiB memory, 2 iterations, 1 degree of parallelism.",
      "On next user login (when you have the plaintext password), verify against old hash, then re-hash with Argon2id and store the new hash.",
      "Mark users who have not logged in for migration-window period for forced password reset.",
      "Remove old hash format support after migration window closes.",
    ],
    migrationPitfall:
      "Do not force all users to reset passwords simultaneously — this creates a massive credential-reset attack surface. Use opportunistic re-hashing on login. Set a reasonable migration window (e.g., 6-12 months) before forcing resets for inactive accounts.",
  },
  {
    id: "aescbc-to-aesgcm",
    from: "AES-CBC + separate HMAC",
    to: "AES-256-GCM (AEAD)",
    priority: "high",
    recommendation: "recommended",
    fromAlgorithmId: undefined,
    toAlgorithmId: "aes256gcm",
    whyMigrate:
      "AES-CBC without authentication is vulnerable to padding oracle attacks (Vaudenay 2002), which recover full plaintext. Even with a separate HMAC, the encrypt-then-MAC composition must be implemented exactly right — MAC-then-encrypt (the wrong order) leaves the padding oracle open.",
    riskOfStaying:
      "Padding oracle attacks against AES-CBC have been demonstrated in production against ASP.NET, Java Server Faces, and TLS (Lucky13, POODLE). Encrypt-then-MAC mitigates this but is easy to implement incorrectly. AEAD eliminates the entire class of vulnerability.",
    safeUpgradePath: [
      "Replace AES-CBC + HMAC with AES-256-GCM, which provides integrated authentication.",
      "Migrate stored ciphertext: decrypt with old scheme, re-encrypt with AES-256-GCM, mark with version indicator.",
      "Use a format version byte in your ciphertext envelope so old and new formats coexist during rollout.",
      "Verify that your AES-GCM implementation checks the authentication tag before releasing any plaintext.",
    ],
    migrationPitfall:
      "Do not mix up encrypt-then-MAC with MAC-then-encrypt during the transition. If you must support CBC during migration, ensure the MAC covers the ciphertext (not the plaintext) and is verified before any decryption occurs.",
  },
  {
    // Preserve the route ID used by existing links; the destination is now profile-dependent.
    id: "rsa-to-ed25519",
    from: "RSA-2048 signatures",
    to: "Supported PQ signing profile and verifier migration",
    priority: "high",
    recommendation: "recommended",
    fromAlgorithmId: undefined,
    toAlgorithmId: "mldsa65",
    whyMigrate:
      "December 2026 guidance accelerates PQ migration. Replacing RSA with another classical signature does not deliver PQ authentication. Choose a supported ML-DSA or SLH-DSA signing profile according to verifier support, artifact lifetime, and applicable policy; the linked ML-DSA-65 entry is an example, not a universal parameter mandate.",
    riskOfStaying:
      "Long-lived signatures and trust anchors can outlast their classical assumptions. Older retirement dates are not a guarantee of safety until that date. The recent disclosures do not provide a new RSA attack cost or prove that Ed25519 is a safer replacement.",
    safeUpgradePath: [
      "Inventory signing keys, trusted roots, downstream verifiers, supported formats, and the required verification lifetime.",
      "Select a published signing and rollover profile supported by every required verifier. Deploy ML-DSA or SLH-DSA where that complete profile is supported.",
      "Generate fresh keys and update verifier trust through an authenticated rollout. For a reviewed hybrid signature profile, enforce its required verification policy; accepting either signature does not provide the same assurance as requiring both.",
      "Where PQ support is unavailable, document an interim classical profile permitted by the actual platform. P-384 or RSA at least 3072 bits are documented interim CA options in relevant guidance, not universal substitutes or PQ protection.",
      "Test old and new verifiers, rejection of missing required signatures, rollback rules, and retirement of the old signing authority before enforcing the new profile.",
    ],
    migrationPitfall:
      "A key-size or algorithm swap does not migrate certificate chains, firmware roots, or verification policy. RSA-OAEP encryption is not an RSA signing profile. Never claim a hybrid KEM has upgraded signature authentication.",
  },
  {
    id: "x25519-to-hybrid",
    from: "X25519-only key exchange",
    to: "Supported hybrid key agreement, such as RFC 10024 TLS",
    priority: "high",
    recommendation: "recommended",
    fromAlgorithmId: "curve25519",
    toAlgorithmId: "mlkem768",
    whyMigrate:
      "Standalone X25519 is quantum-vulnerable and is now subject to additional unquantified uncertainty following the December 2026 disclosures. A supported robust hybrid profile adds an independent PQ component without treating the classical component as guaranteed secure.",
    riskOfStaying:
      "Recorded traffic can outlive the assumptions protecting its key exchange. Current migration guidance warrants action before a practical attack is public; the disclosures do not publish a new X25519 attack cost.",
    safeUpgradePath: [
      "For TLS 1.3, enable a maintained implementation of RFC 10024 X25519MLKEM768 where peers support it; verify the negotiated group rather than relying only on configuration.",
      "Follow the named profile's encoding, validation, shared-secret ordering, transcript binding, and key schedule. RFC 10024 places the ML-KEM secret before X25519; generic concatenation advice is not a protocol specification.",
      "Set and test the required downgrade policy. When hybrid support is unavailable, current browser guidance prefers supported P-384 ECDHE as an interim classical fallback; keep its quantum vulnerability explicit.",
      "For application-layer protocols, use their published migration profile and maintained implementation. Review authentication, key confirmation, identity binding, randomness, and key erasure separately.",
    ],
    migrationPitfall:
      "The one-secure-component objective depends on the reviewed construction and its implementation. A concern about X25519 alone does not establish a break of the complete hybrid, but hybrid key agreement does not upgrade certificate or peer authentication. Follow protocol guidance rather than dropping or replacing a component yourself.",
  },
  {
    id: "tls10-to-tls13",
    from: "TLS 1.0 / 1.1",
    to: "TLS 1.3",
    priority: "high",
    recommendation: "recommended",
    fromAlgorithmId: undefined,
    toAlgorithmId: "chacha20poly",
    whyMigrate:
      "TLS 1.0 and 1.1 are deprecated by IETF (RFC 8996, March 2021) and removed from all major browsers. They support weak cipher suites, lack forward secrecy by default, and are vulnerable to BEAST, POODLE, Lucky13, and FREAK attacks. PCI-DSS prohibited TLS 1.0 since June 2018.",
    riskOfStaying:
      "Active exploitation: TLS 1.0/1.1 downgrade attacks are practical. Compliance failure: PCI-DSS, HIPAA, FedRAMP all require TLS 1.2 minimum. Browser rejection: Chrome, Firefox, Safari, and Edge all refuse TLS 1.0/1.1 connections.",
    safeUpgradePath: [
      "Configure servers to offer TLS 1.3 as preferred, TLS 1.2 as fallback. Disable TLS 1.0 and 1.1 entirely.",
      "For TLS 1.3, configure supported RFC 10024 hybrid groups and an explicit fallback policy separately from AES-GCM or ChaCha20-Poly1305 cipher suites. For any necessary classical fallback, assess supported P-384 ECDHE under current guidance.",
      "Test with SSL Labs or testssl.sh to verify no legacy protocol support remains.",
      "Monitor for client-side failures — extremely old clients may not support TLS 1.2/1.3, but these are vanishingly rare.",
    ],
    migrationPitfall:
      "Do not enable TLS 1.0/1.1 'just for one legacy client.' A single weak protocol version available on a server enables downgrade attacks that affect all clients. Address the legacy client instead of weakening the server.",
  },
  {
    id: "static-rsa-to-ecdhe",
    from: "Static RSA key exchange",
    to: "TLS 1.3 with supported hybrid ephemeral key agreement",
    priority: "high",
    recommendation: "recommended",
    fromAlgorithmId: undefined,
    toAlgorithmId: "mlkem768",
    whyMigrate:
      "Static RSA key exchange exposes recorded sessions if the long-term RSA key is later recovered. TLS 1.3 removes static RSA key transport; supported RFC 10024 hybrid ephemeral key agreement also addresses PQ migration. Do not confuse RSA key transport with RSA certificate signatures.",
    riskOfStaying:
      "Complete retroactive decryption of all recorded sessions if the server key is compromised. This is not theoretical — intelligence agencies and threat actors routinely record encrypted traffic for later decryption. The Heartbleed vulnerability (2014) demonstrated that server key compromise is a realistic threat.",
    safeUpgradePath: [
      "Upgrade to TLS 1.3 and select supported RFC 10024 hybrid ephemeral key agreement. TLS 1.3 alone is insufficient: PSK-only modes and classical groups have different guarantees.",
      "If stuck on TLS 1.2, disable RSA key exchange cipher suites and enable only ECDHE suites.",
      "Where hybrid support is unavailable, assess supported P-384 ECDHE as an interim classical choice and record the remaining migration risk.",
      "Verify negotiated groups and fallback behavior, and separately inventory CA keys and endpoint authentication under current platform guidance.",
    ],
    migrationPitfall:
      "Simply upgrading to TLS 1.2 is not sufficient — TLS 1.2 still supports static RSA key exchange by default. You must explicitly configure cipher suite preferences to exclude RSA key exchange and prefer ECDHE suites.",
  },
];
