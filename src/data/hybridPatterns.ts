export type HybridPattern = {
  id: string;
  name: string;
  category: "key-exchange" | "signature" | "encryption" | "hash-and-sign";
  classical: string;
  postQuantum: string;
  combinationMethod: string;
  diagram: string;
  deployedIn: string[];
  rationale: string;
  limitations: string;
  recommendation: "recommended" | "acceptable" | "research";
};

export const HYBRID_PATTERNS: HybridPattern[] = [
  {
    id: "x25519-mlkem768",
    name: "X25519MLKEM768 (TLS 1.3)",
    category: "key-exchange",
    classical: "X25519 (Curve25519 ECDH)",
    postQuantum: "ML-KEM-768 (FIPS 203)",
    combinationMethod: "Use RFC 10024: ML-KEM shared secret first, then X25519 shared secret, as input to the TLS 1.3 key schedule. Preserve its validation, encoding, and transcript-binding requirements.",
    diagram: "Client share: ML-KEM-768 encapsulation key || X25519 ephemeral share\nServer share: ML-KEM ciphertext || X25519 ephemeral share\nTLS input: ML-KEM shared secret || X25519 shared secret\nCertificate authentication is evaluated separately.",
    deployedIn: ["Chrome (documented hybrid TLS)", "Firefox (documented hybrid TLS)"],
    rationale: "The reviewed hybrid targets key-establishment security when at least one component remains secure. Current X25519 uncertainty does not by itself break this combined construction; ML-KEM remains the independent PQ component.",
    limitations: "The guarantee depends on the protocol, validation, transcript, randomness, and implementation. It is not a proof for arbitrary HKDF recipes or PQ certificate authentication. Test negotiated groups, downgrade policy, and larger handshake messages.",
    recommendation: "recommended",
  },
  {
    id: "ecdsa-mldsa44",
    name: "ECDSA P-256 + ML-DSA-44 (profile required)",
    category: "signature",
    classical: "ECDSA P-256 (NIST FIPS 186-5)",
    postQuantum: "ML-DSA-44 (NIST FIPS 204)",
    combinationMethod: "Illustrative dual signatures with independent keys. A named reviewed profile must bind both keys, the same message and context, and require both verifications when claiming one-secure-component assurance.",
    diagram: "Message and signing context\nECDSA P-256 signature plus ML-DSA-44 signature\nVerifier enforces the profile and validates BOTH signatures\nTrust-chain and format compatibility are separate requirements.",
    deployedIn: ["Illustrative composition; verify a specific supported deployment profile"],
    rationale: "A correctly designed and enforced dual-signature policy can retain forgery resistance when one component remains secure. Existing ECDSA-only verifiers do not gain PQ authentication merely because a second signature is attached.",
    limitations: "P-256 carries the December 2026 advisory. This example is not a universal TLS certificate format or a way around Chrome's P-256 CA policy. Check parameter choices, chain validation, downgrade handling, size, and verifier support.",
    recommendation: "research",
  },
  {
    id: "x25519-classic-mceliece",
    name: "X25519 + Classic McEliece",
    category: "key-exchange",
    classical: "X25519 (Curve25519 ECDH)",
    postQuantum: "Classic McEliece (code-based)",
    combinationMethod: "Requires a separately reviewed protocol and robust combiner, including identity and transcript binding. A cached or out-of-band McEliece public key needs authenticated distribution.",
    diagram: "Reviewed protocol binds both peers and the transcript\nX25519 and the selected Classic McEliece parameter set produce separate secrets\nA reviewed combiner and key schedule derive the session keys\nAuthenticate any cached or out-of-band public key.",
    deployedIn: ["Research profiles; verify the exact protocol and McEliece parameter set"],
    rationale: "Code-based assumptions can provide diversity from lattice-based KEMs. X25519 remains subject to current advisory review; neither component name nor age of study establishes an absolute security guarantee.",
    limitations: "McEliece public-key size is parameter-specific and can be hundreds of kilobytes. This is not an RFC 10024 group. Confirm authenticated key distribution, combiner analysis, and maintained implementation support before use.",
    recommendation: "research",
  },
  {
    id: "aes256-chacha20",
    name: "AES-256-GCM then ChaCha20-Poly1305",
    category: "encryption",
    classical: "AES-256-GCM",
    postQuantum: "ChaCha20-Poly1305 (not PQ-specific, but algorithmic diversity)",
    combinationMethod: "Encrypt-then-encrypt: first encrypt with AES-256-GCM, then encrypt the ciphertext with ChaCha20-Poly1305 using an independent key.",
    diagram: "Plaintext ──→ AES-256-GCM(k₁) ──→ ct₁ ──→ ChaCha20-Poly1305(k₂) ──→ ct₂\n\nDecrypt: ct₂ ──→ ChaCha20⁻¹(k₂) ──→ ct₁ ──→ AES-GCM⁻¹(k₁) ──→ plaintext\n\nk₁ ≠ k₂ (independent keys required)",
    deployedIn: ["Theoretical / defense-in-depth architectures"],
    rationale: "If either cipher is broken, the other provides confidentiality. Orthogonal implementations (hardware AES-NI vs software ChaCha) also provide side-channel diversity.",
    limitations: "Doubles encryption cost. Two independent keys must be managed. Rarely justified outside ultra-high-assurance contexts.",
    recommendation: "research",
  },
  {
    id: "ed25519-slhdsa",
    name: "Ed25519 + SLH-DSA-128s (profile required)",
    category: "hash-and-sign",
    classical: "Ed25519 (RFC 8032)",
    postQuantum: "SLH-DSA-128s (NIST FIPS 205, hash-based)",
    combinationMethod: "Use a named reviewed dual-signature profile with independent keys, bound message/context and key identities, and mandatory verification of both components.",
    diagram: "Message and signing context\nEd25519 signature plus SLH-DSA-128s signature\nVerifier enforces the profile and validates BOTH signatures\nClassical-only verifiers receive no PQ guarantee.",
    deployedIn: ["Illustrative composition; verify a specific supported signing profile"],
    rationale: "SLH-DSA supplies a standardized hash-based PQ signature component. Under the specified dual-verification policy, one secure component can preserve forgery resistance. Ed25519's current advisory remains relevant to any classical-only verifier.",
    limitations: "SLH-DSA-128s signatures are about 7.9 KB. Verify exact parameter sets, throughput, formats, and chain support. Hash-based PQ signatures do not make Ed25519 immune to a group weakness, and a verifier that accepts either signature has a different guarantee.",
    recommendation: "research",
  },
  {
    id: "hybrid-tls13",
    name: "RFC 10024 Hybrid TLS 1.3 Key Agreement",
    category: "key-exchange",
    classical: "X25519, P-256, or P-384 according to the named group",
    postQuantum: "ML-KEM-768 or ML-KEM-1024 according to the named group",
    combinationMethod: "Use X25519MLKEM768, SecP256r1MLKEM768, or SecP384r1MLKEM1024 exactly as specified by RFC 10024. Their encodings and secret ordering are profile-specific.",
    diagram: "Negotiate a supported RFC 10024 group\nValidate and process both components using that group's format\nBind the exchange through the TLS transcript and key schedule\nValidate the certificate chain and endpoint authentication separately.",
    deployedIn: ["TLS 1.3 stacks implementing RFC 10024; verify the negotiated group"],
    rationale: "A standardized migration route for key establishment. Current browser guidance favors X25519MLKEM768 where supported; SecP384r1MLKEM1024 is another defined profile for environments requiring it. Group support does not establish regulatory compliance by itself.",
    limitations: "Classical fallback has different assurance; configure and test policy explicitly. Hybrid key agreement does not provide PQ certificate authentication. Assess the independent curve advisory, trust-chain roles, implementation validation, and handshake size.",
    recommendation: "recommended",
  },
  {
    id: "p256-mlkem1024",
    name: "P-256 + ML-KEM-1024 (unstandardized example)",
    category: "key-exchange",
    classical: "ECDH P-256 (NIST FIPS 186-5)",
    postQuantum: "ML-KEM-1024 (FIPS 203, NIST category 5)",
    combinationMethod: "No generic concatenation recipe here establishes a reviewed protocol. RFC 10024 instead defines SecP384r1MLKEM1024 when that larger supported TLS profile is appropriate.",
    diagram: "This P-256 plus ML-KEM-1024 pairing is illustrative.\nFor supported category-5 hybrid TLS, evaluate RFC 10024 SecP384r1MLKEM1024.\nCheck implementation, authentication, and applicable policy separately.",
    deployedIn: ["No verified deployment or CNSA endorsement asserted"],
    rationale: "A category-5 KEM does not certify the surrounding protocol, its classical component, or a compliance profile. Preserve this example for comparison while directing deployment choices to published supported profiles.",
    limitations: "Not an RFC 10024 group and not established here as CNSA-approved. P-256 carries current advisory concerns. NIST security category 5 is a comparison target, not an exact measured quantum bit count.",
    recommendation: "research",
  },
  {
    id: "ml-dsa65-falcon512",
    name: "ML-DSA-65 + FALCON-512 (Diverse PQ Signatures)",
    category: "signature",
    classical: "ML-DSA-65 (NIST FIPS 204, lattice-based)",
    postQuantum: "FALCON-512 (NTRU lattice, compact signatures)",
    combinationMethod: "Dual PQ signatures from different lattice families. Both must verify. Hedges against a structural break in one lattice construction.",
    diagram: "Message ──┬── ML-DSA-65 ───→ sig₁ (3,309 B) ──┐\n          │                                        ├─→ accept iff BOTH verify\n          └── FALCON-512 ──→ sig₂ (~666 B) ───────┘\n\nDiversity: Module-LWE (ML-DSA) vs NTRU lattice (FALCON)",
    deployedIn: ["Academic PQ diversity proposals", "IETF composite signatures draft"],
    rationale: "Both are PQ-safe but rely on different lattice assumptions (Module-LWE vs NTRU). If one lattice construction suffers a structural break, the other still provides PQ security. Useful when hedging within the lattice family itself.",
    limitations: "Both signatures are PQ-only — no classical fallback. Combined signature size is ~4 KB. FALCON requires careful constant-time implementation for signing. Research-stage combination.",
    recommendation: "research",
  },
];
