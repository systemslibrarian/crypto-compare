# crypto::compare 🔐

**Cryptographic algorithm decision system for engineers, architects, and technical decision-makers.**

100 algorithms. 17 categories. 271 unique linked public demos. Sourced recommendations. Safe-usage guidance. Reference architectures. Post-quantum migration context.

🌐 **[Live Site →](https://crypto-compare.systemslibrarian.dev/)**

**Current advisory — reviewed December 12, 2026:** [December cryptography guidance and Chrome CA-key policy](https://crypto-compare.systemslibrarian.dev/advisories/). Recommendations now prioritize supported PQ or hybrid profiles and document interim classical compatibility. The public disclosures do not identify a confirmed list of broken algorithms or establish revised attack costs. Published security estimates remain distinct from current deployment advice.

> *So whether you eat or drink or whatever you do, do it all for the glory of God.* — 1 Corinthians 10:31

---

## What This Is

crypto::compare is a browser-based decision-support tool for choosing cryptographic algorithms responsibly.

It is designed for the point where real engineering work begins: when someone has to decide what to use for messaging, storage, authentication, signatures, or post-quantum migration, and needs something better than vague advice or a random blog post.

This project helps you:
- choose algorithms by use case rather than by hype
- compare primitives side by side using consistent fields
- understand where recommendations are strong, conditional, or uncertain
- avoid common cryptographic mistakes before they become system failures

This project does **not**:
- implement cryptographic operations
- certify systems for compliance
- replace a professional security review
- protect you from implementation bugs or operational mistakes

---

## Start Here

If you only spend 30 seconds on this repository, use this path:

1. **Need a decision fast?** Start with **If You're Building X → Use This**.
2. **Need to compare options?** Use the live comparison table and decision flowchart.
3. **Need to avoid dangerous mistakes?** Read **Common Pitfalls & Safe Usage** before touching code.

![TLS and HTTPS data flow visual](public/images/tls-https-data-flow.webp)

---

## Why Trust This

This project tries to earn trust in concrete ways rather than by tone alone.

| Signal | What It Means |
|--------|----------------|
| **100 algorithms across 17 categories** | Coverage is broad enough to support real design tradeoffs, not just a curated shortlist |
| **Per-algorithm provenance** | Entries are backed by standards, cryptanalysis, deployment references, and review dates |
| **5-level recommendation model** | Recommendations are not binary; they distinguish safe defaults from acceptable, legacy, research, and avoid |
| **Explicit tradeoffs** | Entries include "Why not this?", assumptions, and "When this changes" conditions |
| **Validation and tests** | Dataset validation is enforced with Zod and covered by a substantial automated test suite |
| **Static architecture** | No backend, no accounts, no telemetry, no hidden recommendation engine |

Trust still has limits here:

- recommendation quality is only as good as the underlying sources and review freshness
- implementation safety still depends on the library and the surrounding system design
- there is no institutional backing, external audit, or guaranteed update cadence

### Freshness Snapshot

- algorithm provenance currently records the source-verification pass dated **2026-09-17**
- each algorithm record includes a `lastReviewed` value in the dataset provenance
- the targeted December guidance review has its own **2026-12-12** advisory date; it does not restamp unchanged specifications, benchmarks, or every historical source as newly reviewed
- recommendation confidence should drop as that review window gets older relative to new cryptanalysis, standards work, or deployment changes

---

## If You're Building X → Use This

These starting points require a supported protocol profile, implementation review, and the current advisory. Classical public-key compatibility choices need explicit conditions and a migration plan.

| Building | Recommended Stack | Why It Works | Real-World Pattern | Avoid This | When It Changes |
|----------|-------------------|--------------|--------------------|------------|-----------------|
| **Secure Messaging** | A maintained end-to-end messaging protocol with supported PQ or hybrid key establishment, authenticated identities, and a specified ratchet | Security depends on the complete protocol, including authentication, state handling, and key erasure; a list of primitives does not establish these properties | Protocol-specific migration with maintained clients and interoperability checks | Homemade KEM combinations or ratchets, treating hybrid exchange as PQ authentication | Review identity-signature migration, compromise recovery, and supported protocol versions separately |
| **Password Storage / Authentication** | Argon2id with strong memory cost, unique salt, TLS in transit | Memory-hard password hashing raises attacker cost materially after database compromise | Modern password storage guidance, password managers, current OWASP direction | MD5, SHA-1, SHA-256 alone, unsalted hashes, low-cost PBKDF2 for new systems | Tune parameters upward as commodity hardware improves |
| **File / Object Encryption at Rest** | AES-256-GCM where hardware acceleration exists, otherwise XChaCha20-Poly1305; HKDF for key separation | AEAD prevents silent tampering; per-file derivation limits blast radius | Per-file encryption, backup encryption, encrypted archives, object storage | ECB, CBC without authentication, nonce reuse, same key for every purpose | Add PQ wrapping when long-term confidentiality matters; use a storage-specific design such as XTS-AES for full-disk encryption |
| **API / Web Encryption** | TLS 1.3 with a supported RFC 10024 hybrid group such as X25519MLKEM768; P-384 only as an applicable interim fallback | Reviewed key establishment and record protection; certificate authentication remains a separate migration dependency | HTTPS, service-to-service APIs, gRPC over TLS | TLS 1.0/1.1, static RSA key exchange, skipped certificate validation, assuming hybrid TLS authenticates peers post-quantum | Inspect all CA keys for Chrome's planned March 15, 2027 rule; distinguish public trust chains from private PKI and leaf keys |
| **Long-Term Sensitive Data** | A reviewed recipient-encryption profile with supported PQ or hybrid key establishment, KDF, AEAD, and authenticated recipient keys | The complete profile protects payloads and binds key establishment to the intended recipients; a KEM alone does not encrypt files | Government, medical, legal, and archival confidentiality planning | Waiting for a "perfect" migration moment, treating stronger ECC or RSA as a PQ destination | Prioritize data lifetime and exposure; plan signatures, trust chains, timestamps, and archival verification separately |
| **Digital Signatures** | A supported PQ signing and verifier profile, with ML-DSA or SLH-DSA where the ecosystem supports it; documented classical compatibility where required | A signature scheme must fit the verifier, encoding, key-management, and trust-chain requirements | Software signing, document signing, API auth, commit signing | Treating Ed25519 as an unconditional new-system default, confusing a KEM with a signature scheme, homemade dual-signature policy | Migrate verifiers and durable trust roots alongside signing keys; verify actual profile and compliance support |

The live tool expands these with detailed stacks, rationale, tradeoffs, and links into specific algorithms.

---

## Crypto Reality

Cryptographic algorithms are **public standards and published constructions**, not secret sauce. AES, SHA-256, HKDF, ML-KEM, and ML-DSA are secure because they have been studied, attacked, formalized, debated, and deployed in the open.

That also means algorithm choice is only part of the problem.

Most real-world failures happen in implementation and operations:
- nonce reuse
- broken key management
- skipped certificate validation
- side channels
- unsafe defaults
- custom code where a vetted library should have been used

**Do not write your own cryptographic primitives.**

Use established libraries. Treat algorithm selection and implementation quality as separate decisions that both matter.

---

## Common Pitfalls & Safe Usage

This section is intentionally direct because crypto mistakes fail hard.

### Critical Rules

| Rule | Why It Matters |
|------|----------------|
| **Never reuse a nonce** with AES-GCM or ChaCha20-Poly1305 | Reuse can destroy confidentiality and authenticity guarantees |
| **Never encrypt without authentication** | Confidentiality without integrity gives attackers room to manipulate ciphertext |
| **Never use fast general-purpose hashes for passwords** | Password storage needs memory-hard functions like Argon2id, not SHA-256 |
| **Never use ECB mode** | It leaks structural information about plaintext |
| **Never hard-code secrets** | Keys in source control or build pipelines eventually leak |
| **Never roll your own crypto** | Custom primitives and protocols fail in ways that are difficult to detect |
| **Never disable certificate verification** | That turns TLS into theater |

### Key Management Basics

- generate keys with a CSPRNG, never a general-purpose PRNG
- separate keys by purpose: encryption, MAC, signing, and derivation keys should not be interchangeable
- rotate long-lived keys on an explicit policy rather than ad hoc intuition
- keep secrets in hardware-backed stores or dedicated secret-management systems where possible
- plan for compromise: revocation, re-issuance, and blast-radius reduction matter as much as initial generation

### What This Tool Does Not Protect Against

- timing leaks, memory-safety bugs, and side-channel vulnerabilities
- bad protocol composition
- poor secrets handling and weak operational controls
- unsafe framework defaults or insecure deployment configuration

Choosing the right primitive helps. It does not make the surrounding system safe by itself.

---

## Recommended Libraries

Algorithm safety depends heavily on implementation quality. If your codebase touches cryptography directly, prefer mature libraries with strong operational history.

| Category | Primary Direction | Common Options |
|----------|-------------------|----------------|
| **General-purpose application crypto** | libsodium | NaCl-family bindings across major languages |
| **TLS and transport security** | BoringSSL or OpenSSL 3.x | Also language-native TLS stacks built on vetted primitives |
| **Rust systems** | ring plus rustls where appropriate | Use ecosystem-native wrappers instead of raw bindings where practical |
| **Post-quantum experimentation and integration** | liboqs and PQClean-derived wrappers | For evaluation and early integration, not blind production use |
| **Browser crypto** | Web Crypto API | Use native browser primitives rather than hand-rolled JavaScript |
| **Go services** | `crypto/*` and `x/crypto` | Prefer standard-library and official extensions |
| **JVM / .NET ecosystems** | Bouncy Castle where needed | Especially when broader algorithm coverage is required |

### Why These Libraries

| Library | Why It Is Trusted | Seen In |
|---------|-------------------|---------|
| **libsodium** | Misuse-resistant API design and broad language support | Modern application crypto, sealed boxes, message encryption |
| **BoringSSL** | Hardened operational pedigree and large-scale deployment | Chrome, Android, large internet-facing systems |
| **OpenSSL 3.x** | Deep ecosystem penetration and compliance relevance | Servers, appliances, enterprise deployments |
| **ring** | Minimalist surface area and strong Rust adoption | Rust TLS and security-sensitive infrastructure |
| **liboqs** | Tracks mainstream PQ standardization work closely | PQ evaluation and migration prototypes |
| **Web Crypto API** | Native browser implementation path | Web apps that need client-side cryptography |

The right pattern is usually: **choose a sound algorithm here, then implement it through one of these libraries instead of custom code.**

---

## Reference Architectures

These are not complete protocols. They are system-level reference patterns that show how the primitives fit together.

### Secure Messaging

```text
Identity Keys → Hybrid Session Setup → HKDF / Ratchet → AEAD Message Encryption → Transcript / State Binding
```

- **Stack:** identity signatures, hybrid key establishment, HKDF-derived message keys, AEAD for messages
- **Security properties:** confidentiality, forward secrecy, compartmentalization, authenticated peer identity

### Web API / TLS-Style Transport

```text
ClientHello → Certificate Validation → Ephemeral Key Agreement → Session Keys → AEAD Records
```

- **Stack:** TLS 1.3, ephemeral key agreement, AEAD record protection, authenticated certificates
- **Security properties:** confidentiality, integrity, server authentication, replay resistance, forward secrecy

### File Encryption System

```text
Passphrase or Master Key → Strong KDF → Per-File Key → AEAD Encryption → Store Ciphertext + Metadata
```

- **Stack:** Argon2id or master-key input, HKDF-style separation, AES-256-GCM or XChaCha20-Poly1305
- **Security properties:** confidentiality, integrity, limited blast radius, portability of encrypted artifacts

### Authentication System

```text
Password → Argon2id → Stored Hash + Salt + Parameters → TLS-Protected Login → Constant-Time Verification
```

- **Stack:** Argon2id, per-user salt, TLS transport, constant-time comparison, controlled session issuance
- **Security properties:** brute-force resistance after breach, safe verification flow, transport confidentiality

These flows are intentionally simple enough to teach and strong enough to guide architecture discussions.

---

## Design Philosophy & Trust Model

### Purpose

This project exists to support engineering judgment, not replace it.

The goal is to help a reader move from "I know crypto matters" to "I can defend this algorithm choice in an architecture review." That is a different goal from implementing libraries, publishing new research, or certifying production systems.

### Conservative Recommendation Philosophy

- prefer algorithms with strong public analysis and meaningful deployment history
- prefer safe defaults over novelty
- treat post-quantum migration as a real planning problem, not marketing language
- show uncertainty explicitly instead of burying it behind a recommendation label

### How Recommendation Levels Work

| Level | Meaning |
|-------|---------|
| **Recommended** | Strong default for new systems in the stated context |
| **Acceptable** | Reasonable in bounded scenarios, compatibility needs, or transitional environments |
| **Legacy** | Still encountered, but not the direction to choose for new systems |
| **Research** | Interesting, promising, or relevant, but not a safe default for ordinary deployment |
| **Avoid** | Unsafe, obsolete, or too failure-prone for responsible new use |

Recommendation levels are based on a combination of:
- public standardization status
- maturity of cryptanalysis
- deployment experience
- implementation ecosystem quality
- misuse risk in ordinary engineering contexts
- relevance to current classical and post-quantum threat models

### Transparency by Design

Each algorithm entry is expected to answer more than "what is it?"

It should also answer:
- **Why would I choose it?**
- **Why would I avoid it?**
- **What assumptions am I making?**
- **What would make this recommendation change later?**

That is why the dataset includes recommendation rationale, assumptions, tradeoffs, estimation methodology, and provenance instead of just names and key sizes.

### Data Sources

The project is grounded in:
- NIST FIPS and SP 800 publications
- IETF RFCs
- ISO and national standards where relevant
- academic papers and cryptanalysis literature
- deployment evidence from major protocol and library ecosystems

See [docs/data-sources.md](docs/data-sources.md) and [src/data/provenance.ts](src/data/provenance.ts) for the source backbone.

The December 26, 2026 source refresh records scoped publication, serialization,
and implementation-source checks for 48 algorithm entries and an upstream API /
documentation review of all 58 implementation mappings. It corrects cipher-mode
classification, parameter-specific lengths, RFC streams, library APIs, and deployment
examples. Source-check dates, broader record-review dates, and publication dates remain
separate. See the [review and correction record](docs/source-review-2026-12-26.md).

### Where Reasonable Experts May Disagree

Some choices in cryptography are not pure right-or-wrong decisions. They are judgment calls under changing constraints.

Common examples:
- **how aggressively to push post-quantum migration today** for systems with different risk horizons and compatibility budgets
- **interim classical signature compatibility** where deployment constraints and applicable policy differ; Ed25519 and ECDSA P-256 now carry dated migration guidance
- **ML-DSA vs more conservative hash-based signatures** when long-term confidence matters more than size or speed
- **Groth16 vs PLONK vs zk-STARKs** when proof size, trusted setup assumptions, prover cost, and transparency matter differently

The project takes a conservative view, but it is explicit that some recommendation boundaries are matters of engineering judgment rather than timeless truth.

### Honest Limitations

- this is not an implementation guide down to API calls and safe parameter handling in every language
- this is not a compliance mapping tool
- this is not a live feed of vulnerabilities, audits, or ecosystem incidents
- this is not guaranteed current forever; review freshness matters
- this is still a solo-maintained project

That honesty is part of the trust model, not a weakness in spite of it.

---

## What You Can Do In The App

| Capability | What It Gives You |
|-----------|--------------------|
| **Browse by category** | 100 algorithms across elliptic curves, encryption, KEM, signatures, hashing, password hashing, ZKPs, MPC, OT/PIR, threshold signatures, and more |
| **Compare side by side** | Consistent field-by-field comparisons adapted to category-specific metrics |
| **Use the decision flowchart** | A guided path from problem statement to algorithm recommendation |
| **Download justification reports** | Markdown output for architecture reviews and design discussion |
| **Filter and sort** | PQ-safe, publication stage, NIST status, deployment, origin, and category-appropriate size dimensions; unlike security properties are never globally ranked |
| **Review hybrid patterns** | Classical-plus-PQ constructions for practical migration planning |
| **Explore linked demo projects** | 271 unique linked public demos across the mapped categories, with per-category project context in the explainer panels |
| **Read safety and architecture guidance** | Use-case content, pitfalls, library direction, and system-level flows |

### Coverage Snapshot

| Category | Examples |
|----------|----------|
| CSPRNG | CSPRNG (OS), ChaCha20-based DRBG |
| Symmetric Encryption | AES-256-GCM, ChaCha20-Poly1305, XChaCha20-Poly1305 |
| Hashing | SHA-2, SHA-3, BLAKE2b, BLAKE3 |
| MAC | HMAC-SHA-256, CMAC-AES, KMAC-256 |
| KDF | HKDF, Argon2-KDF |
| Password Hashing | Argon2id, bcrypt, scrypt, PBKDF2 |
| Asymmetric Encryption | RSA-OAEP, ECIES |
| KEM | ML-KEM, HQC, Classic McEliece, FrodoKEM |
| Signatures | ML-DSA, FALCON, SLH-DSA, XMSS |
| Threshold Signatures | FROST, GG20 |
| Secret Sharing | Shamir, Feldman VSS, Additive |
| Homomorphic Encryption | TFHE, CKKS, BGV |
| ZKP | Groth16, zk-STARKs, PLONK |
| MPC | SPDZ, ABY, Garbled Circuits |
| OT / PIR | OT, SimplePIR, SealPIR |
| Steganography | LSB, DCT, Spread Spectrum |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 static export |
| Language | TypeScript in strict mode |
| Validation | Zod-based dataset validation |
| Testing | Vitest + Testing Library |
| Styling | Tailwind CSS |
| Deployment | GitHub Pages |

No backend. No accounts. No cookies. No analytics.

### Accessibility and Responsiveness

The app includes semantic landmarks, ARIA states and labels, keyboard navigation, focus-visible support, reduced-motion handling, touch-friendly controls, and mobile layouts for smaller screens.

---

## Getting Started

```bash
git clone https://github.com/systemslibrarian/crypto-compare.git
cd crypto-compare
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the local development server |
| `npm run build` | Build the static export |
| `npm run test` | Run the automated unit/component test suite |
| `npm run test:e2e` | Run the Playwright end-to-end smoke tests against the static export |
| `npm run test:demos` | Run demo-sync and demo-resource integrity tests |
| `npm run type-check` | Run the TypeScript checker |
| `npm run lint` | Run linting |
| `npm run check:demos` | Compare local demo mappings to the live crypto-lab catalog |
| `npm run check:demos:json` | Output demo sync report as JSON for automation |
| `npm run check:demos:report` | Write demo sync JSON report to demo-sync-report.json |
| `npm run validate:full` | Run dataset validation, strict live demo sync, and the generated-stats check |
| `npm run sync:stats` | Rewrite this README's headline counts from `src/lib/siteStats.ts` |
| `npm run check:stats` | Report drift in those counts and exit non-zero (writes nothing) |
| `npm run generate:og` | Re-rasterize `public/og.png` from the current counts |

`npm run type-check` uses the native TypeScript 7 compiler. JavaScript-API
consumers such as ESLint use Microsoft's side-by-side TypeScript 6 wrapper until
their declared peer ranges include TypeScript 7; `npm run check:typescript`
guards both identities and the compiler executable selected by npm.
The declaration beside `src/app/globals.css` covers only that stylesheet.
Type checking rejects unknown plain CSS imports, and its tooling guard checks
that the paired CSS source exists; a declaration alone cannot prove that.

Offline audit option:
Run `npx tsx scripts/check-demo-sync.ts --live-html-path=/tmp/crypto-lab.html --strict` to compare against a saved catalog snapshot.
Advanced options:
Use `--timeout-ms=<n>` and `--max-retries=<n>` to tune network behavior for constrained CI or unreliable connections.
Use `--help` to print all available flags.

---

## Project Structure

```text
src/
├── app/                      # routes and layout
├── components/               # UI, decision guides, architectures, safety content
├── data/                     # algorithm dataset, categories, hybrid patterns, provenance
├── lib/                      # comparison logic, validation, keyboard shortcuts
├── types/                    # strict TypeScript data models
└── __tests__/                # behavioral and dataset tests
```

High-value files:

- [src/components/CryptoCompare.tsx](src/components/CryptoCompare.tsx)
- [src/components/DecisionFlowchart.tsx](src/components/DecisionFlowchart.tsx)
- [src/components/UseCaseGuide.tsx](src/components/UseCaseGuide.tsx)
- [src/components/SafeUsage.tsx](src/components/SafeUsage.tsx)
- [src/components/ReferenceArchitectures.tsx](src/components/ReferenceArchitectures.tsx)
- [src/components/DesignPhilosophy.tsx](src/components/DesignPhilosophy.tsx)
- [src/data/algorithms.ts](src/data/algorithms.ts)
- [src/data/provenance.ts](src/data/provenance.ts)

---

## Related Projects

Each category in the app links to working demo projects that illustrate the cryptographic concepts in practice.

- Full live crypto-lab index: [crypto-lab.systemslibrarian.dev](https://crypto-lab.systemslibrarian.dev/)
- App mapping source of truth: [src/data/demoResources.ts](src/data/demoResources.ts)
- Current mapped crypto-lab demos: **271** unique slugs (kept in sync with the live crypto-lab catalog)

The list below is representative rather than exhaustive.

| Project | Focus |
|---------|-------|
| [Quantum Vault KPQC](https://github.com/systemslibrarian/crypto-lab-quantum-vault-kpqc) | Symmetric crypto, KEM, signatures, KDF, MAC, secret sharing, CSPRNG |
| [Blind Oracle](https://github.com/systemslibrarian/crypto-lab-blind-oracle) | Fully homomorphic encryption (TFHE) |
| [Silent Tally](https://github.com/systemslibrarian/crypto-lab-silent-tally) | Secure multi-party computation |
| [FROST Threshold](https://github.com/systemslibrarian/crypto-lab-frost-threshold) | Threshold signatures (FROST / Ed25519) |
| [Patron Shield](https://github.com/systemslibrarian/crypto-lab-patron-shield) | Private information retrieval (PIR) |
| [Iron Letter](https://github.com/systemslibrarian/crypto-lab-iron-letter) | Asymmetric / public-key encryption (ECIES, RSA-OAEP) |
| [Shadow Vault](https://github.com/systemslibrarian/crypto-lab-shadow-vault) | Deniable symmetric encryption (ChaCha20-Poly1305) |
| [Dad Mode Morse](https://github.com/systemslibrarian/dad-mode-morse2) | Symmetric encryption + digital signatures |
| [Corrupted Oracle](https://github.com/systemslibrarian/crypto-lab-corrupted-oracle) | CSPRNG backdoor demonstration (Dual_EC_DRBG) |
| [ZK Proof Lab](https://github.com/systemslibrarian/crypto-lab-zk-proof-lab) | Zero-knowledge proof systems |
| [Phantom Vault](https://github.com/systemslibrarian/crypto-lab-phantom-vault) | Stateless password manager (PBKDF2 + HMAC-DRBG) |
| [snow2](https://github.com/systemslibrarian/snow2) | Steganography / covert channels |
| [Hybrid Wire](https://github.com/systemslibrarian/crypto-lab-hybrid-wire) | Hybrid post-quantum key exchange (X25519 + ML-KEM-768) |
| [Kyber Vault](https://github.com/systemslibrarian/crypto-lab-kyber-vault) | ML-KEM (CRYSTALS-Kyber) key encapsulation — NIST FIPS 203 |
| [Dilithium Seal](https://github.com/systemslibrarian/crypto-lab-dilithium-seal) | ML-DSA (CRYSTALS-Dilithium) post-quantum signatures — NIST FIPS 204 |
| [SPHINCS+ Ledger](https://github.com/systemslibrarian/crypto-lab-sphincs-ledger) | SLH-DSA (SPHINCS+) hash-based PQ signatures — NIST FIPS 205 |
| [Ratchet Wire](https://github.com/systemslibrarian/crypto-lab-ratchet-wire) | Double Ratchet Algorithm (Signal protocol) |
| [Shamir Gate](https://github.com/systemslibrarian/crypto-lab-shamir-gate) | Shamir's Secret Sharing with polynomial visualization |
| [Iron Serpent](https://github.com/systemslibrarian/crypto-lab-iron-serpent) | Serpent-256 block cipher (AES finalist) |
| [Dead Sea Cipher](https://github.com/systemslibrarian/crypto-lab-dead-sea-cipher) | Cryptographic history — Atbash to AES-256-GCM |
| [Biham Lens](https://github.com/systemslibrarian/crypto-lab-biham-lens) | Differential cryptanalysis (Biham & Shamir, DES) |
| [AES Modes](https://github.com/systemslibrarian/crypto-lab-aes-modes) | AES modes comparison — ECB, CBC, CTR, GCM, CCM with attacks |
| [Format Ward](https://github.com/systemslibrarian/crypto-lab-format-ward) | Format-preserving encryption (FF1, FF3-1) |
| [Padding Oracle](https://github.com/systemslibrarian/crypto-lab-padding-oracle) | CBC padding oracle attack (Vaudenay 2002) |
| [Timing Oracle](https://github.com/systemslibrarian/crypto-lab-timing-oracle) | Timing side-channel attacks and constant-time defenses |
| [Curve Lens](https://github.com/systemslibrarian/crypto-lab-curve-lens) | Elliptic curve explorer — point arithmetic, ECDH |
| [X3DH Wire](https://github.com/systemslibrarian/crypto-lab-x3dh-wire) | X3DH asynchronous key agreement (Signal handshake) |
| [BIKE Vault](https://github.com/systemslibrarian/crypto-lab-bike-vault) | BIKE code-based post-quantum KEM |
| [McEliece Gate](https://github.com/systemslibrarian/crypto-lab-mceliece-gate) | Classic McEliece — oldest post-quantum KEM (1978) |
| [HQC Vault](https://github.com/systemslibrarian/crypto-lab-hqc-vault) | HQC Hamming Quasi-Cyclic post-quantum KEM |
| [Noise Pipe](https://github.com/systemslibrarian/crypto-lab-noise-pipe) | Noise Protocol Framework — handshake patterns + WireGuard |
| [Falcon Seal](https://github.com/systemslibrarian/crypto-lab-falcon-seal) | Falcon NTRU lattice signatures (NIST alternate) |
| [Babel Hash](https://github.com/systemslibrarian/crypto-lab-babel-hash) | Hash functions — SHA-256, SHA3-256, BLAKE3 with attacks |
| [KDF Chain](https://github.com/systemslibrarian/crypto-lab-kdf-chain) | KDF comparison — HKDF, PBKDF2, scrypt, Argon2id |
| [MAC Race](https://github.com/systemslibrarian/crypto-lab-mac-race) | MAC comparison — HMAC, CMAC, Poly1305, GHASH |
| [RSA Forge](https://github.com/systemslibrarian/crypto-lab-rsa-forge) | RSA demo — textbook, OAEP, PSS, live attacks |
| [Meow Decoder](https://github.com/systemslibrarian/meow-decoder) | Secure optical air-gap file transfer via QR-code GIFs |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

[GitHub: systemslibrarian](https://github.com/systemslibrarian)

---

## License

MIT

### Dependency security and browser support

The supported development-tool migrations and exact upstream lint-package patch
are documented in [dependency-security-migration.md](docs/dependency-security-migration.md).
Tailwind4 requires Safari16.4+, Chrome111+ or Firefox128+. Every existing
application lint rule remains enabled; the Next16/ESLint9 migration adds its
reviewed React Hooks and navigation checks. `npm test` also verifies the
vendored upstream rule hashes and root-directory/navigation compatibility fixtures.
